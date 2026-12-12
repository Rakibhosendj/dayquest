import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext, Script } from "node:vm";
import { isTrustedWebPushEndpoint } from "../supabase/functions/_shared/push-endpoint.mjs";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const [app, html, css, worker, saveFunction, sendFunction] = await Promise.all([
  read("../app.js"),
  read("../index.html"),
  read("../style.css"),
  read("../sw.js"),
  read("../supabase/functions/save-notification-subscription/index.ts"),
  read("../supabase/functions/send-loan-reminders/index.ts"),
]);

test("main application JavaScript parses", () => {
  assert.doesNotThrow(() => new Script(app, { filename: "app.js" }));
});

test("HTML has no duplicate IDs", () => {
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
  assert.equal(ids.length, new Set(ids).size);
});

test("all sidebar pages and report sections resolve", () => {
  const tags = [...html.matchAll(/<(?:section|div)\b[^>]*>/gi)].map((match) => match[0]);
  const panelIds = new Set(tags.filter((tag) => /\bclass=["'][^"']*\bpanel\b/.test(tag))
    .map((tag) => tag.match(/\bid=["']([^"']+)["']/)?.[1]).filter(Boolean));
  const tabTargets = [...html.matchAll(/data-tab=["']([^"']+)["']/g)].map((match) => match[1]);
  for (const target of tabTargets) assert.ok(panelIds.has(target), "missing page panel: " + target);
  const paneTargets = new Set([...html.matchAll(/data-report-pane=["']([^"']+)["']/g)].map((match) => match[1]));
  const reportTargets = [...html.matchAll(/data-report-go=["']([^"']+)["']/g)].map((match) => match[1]);
  for (const target of reportTargets) {
    if (target !== "all") assert.ok(paneTargets.has(target), "missing report pane: " + target);
  }
});

test("all seven sidebar groups start collapsed", () => {
  const contents = [...html.matchAll(/<div\b[^>]*class=["'][^"']*side-menu-section-items[^"']*["'][^>]*>/g)].map((match) => match[0]);
  assert.equal(contents.length, 7);
  assert.ok(contents.every((tag) => /\bhidden(?:=|\s|>)/.test(tag)));
});

test("Starting creditor and debtor balances refresh to the settlement date and calculate remaining amounts by As Of date", () => {
  const helper = app.match(/function openingBalanceRemainingAt\(item,asOfDate=today\(\)\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(helper, "shared opening-balance remaining helper exists");
  const remaining = runInNewContext("(" + helper + ")", { today: () => "2026-12-09" });
  const account = {
    amount: 100,
    settlements: [
      { amount: 20, date: "2026-12-02" },
      { amount: 10, date: "2026-12-10" },
      { amount: 5, date: "" },
    ],
  };
  assert.equal(remaining(account, "2026-12-09"), 75);
  assert.equal(remaining(account, "2026-12-10"), 65);
  assert.match(app, /function renderCreditorsPage\([\s\S]*?remainingOpening=item=>openingBalanceRemainingAt\(item,asOf\)/);
  assert.match(app, /function renderDebtorsPage\([\s\S]*?remainingOpening=item=>openingBalanceRemainingAt\(item,asOf\)/);
  assert.ok(app.includes("if(kind==='creditor'&&accountSettlementReturn?.page==='creditors'&&$('creditorPageToDate'))$('creditorPageToDate').value=date;"));
  assert.ok(app.includes("if(kind==='debtor'&&accountSettlementReturn?.page==='debitors'&&$('debtorPageToDate'))$('debtorPageToDate').value=date;"));
  assert.match(app, /function openAccountReportPage\([\s\S]*?setTab\(destination/);
});
test("creditor report renderer safely handles optional legacy DOM nodes", () => {
  assert.ok(app.includes("const creditorTotalNode=$('iOweTotal');if(creditorTotalNode)"));
  assert.ok(app.includes("const creditorDateNode=$('creditorAsOfLabel');if(creditorDateNode)"));
  assert.ok(app.includes("latestCreditorOutstandingTotal=supplierTotal+expenseOweTotal+openingCreditorTotal"));
  assert.ok(app.includes("money(latestCreditorOutstandingTotal)} outstanding"));
});

test("Outstanding is removed as a menu page while account settlement stays available from ledgers", () => {
  const navStart = html.indexOf('<nav id="sideNav"');
  const navEnd = html.indexOf('</nav>', navStart);
  const nav = navStart >= 0 && navEnd >= navStart ? html.slice(navStart, navEnd) : "";
  assert.equal(nav.includes('Outstanding'), false);
  assert.ok(nav.includes('data-tab="creditors"'));
  assert.ok(nav.includes('data-tab="debitors"'));
  const pageStart = html.indexOf('<section id="accountDueSettlement"');
  const pageEnd = html.indexOf('</section>', pageStart);
  const page = pageStart >= 0 && pageEnd >= pageStart ? html.slice(pageStart, pageEnd) : "";
  assert.ok(page.includes('id="expenseDueActionForm"'));
  assert.ok(page.includes('id="expenseDueCashAmount"'));
  assert.ok(page.includes('id="expenseDueBankAmount"'));
  assert.ok(page.includes('id="expenseDueActionDate"'));
  assert.equal(page.includes('id="expenseDueList"'), false);
  assert.match(app, /function prepareCreditorRepaymentPage\([\s\S]*?setTab\('accountDueSettlement'\)/);
  assert.match(app, /function openExpenseDueAction\([\s\S]*?setTab\('accountDueSettlement'\)/);
  assert.match(app, /function goBackToPreviousPage\([\s\S]*?accountDueSettlement/);
  assert.ok(app.includes("openAccountReportPage(kind==='creditor'?'creditors':'debitors'"));
  assert.equal(app.includes('renderExpenseDueList'), false);
  assert.ok(css.includes('#accountDueSettlement .outstanding-payment-grid'));
  assert.equal(css.includes('#payExpenseDue'), false);
});
test("visible search, filter, and settings fields have accessible names", () => {
  for (const id of ["expenseSearch", "expenseFilter", "newSettingSupplier", "newProductCatalogName", "newProductCatalogBangla", "newSettingProductType", "newSettingUnit"]) {
    const tag = html.split("\n").find((line) => line.includes('id="' + id + '"')) ?? "";
    assert.match(tag, /aria-label=/, "missing accessible label for " + id);
  }
});

test("push endpoint allowlist accepts known browser providers only", () => {
  for (const endpoint of [
    "https://fcm.googleapis.com/fcm/send/example-token",
    "https://updates.push.services.mozilla.com/wpush/v2/example-token",
    "https://web.push.apple.com/example-token",
  ]) assert.equal(isTrustedWebPushEndpoint(endpoint), true, endpoint);
  for (const endpoint of [
    "http://fcm.googleapis.com/fcm/send/example-token",
    "https://fcm.googleapis.com.evil.example/send/token",
    "https://user@fcm.googleapis.com/fcm/send/token",
    "https://fcm.googleapis.com:8443/fcm/send/token",
    "https://127.0.0.1/internal",
    "https://localhost/push",
    "https://fcm.googleapis.com",
  ]) assert.equal(isTrustedWebPushEndpoint(endpoint), false, endpoint);
});

test("both push Edge Functions validate subscriptions before storing or sending", () => {
  assert.ok(saveFunction.includes("isTrustedWebPushEndpoint(endpoint)"));
  assert.ok(sendFunction.includes("isTrustedWebPushEndpoint(device.endpoint)"));
  assert.ok(sendFunction.includes("device.subscription?.endpoint"));
});

test("CSS braces are balanced", () => {
  assert.equal((css.match(/\{/g) ?? []).length, (css.match(/\}/g) ?? []).length);
});

test("Budget create, delete, and add-product buttons have click handlers", () => {
  for (const [id, handler] of [
    ["newBudgetBtn", "createBudget"],
    ["budgetDeleteBtn", "deleteCurrentBudget"],
    ["addBudgetRowBtn", "addBudgetRow"],
  ]) {
    assert.match(app, new RegExp("\\$\\('" + id + "'\\)\\.addEventListener\\('click',\\s*" + handler + "\\)"));
    assert.equal([...html.matchAll(new RegExp('id="' + id + '"', "g"))].length, 1);
  }
});

test("Budget action buttons use compact font and spacing", () => {
  assert.match(css, /#budget button[\s\S]*?font-size:\s*11\.5px/);
  assert.match(css, /#otherBudget \.budget-toolbar button[\s\S]*?font-size:\s*11px/);
});

test("Share Budget panel stays hidden until its own navigation tab is active", () => {
  assert.match(css, /\.budget-share-page\s*\{\s*display:\s*none;/);
  assert.match(css, /\.budget-share-page\.active\s*\{\s*display:\s*grid/);
});

test("PWA cache uses the current CSS and JavaScript asset versions", () => {
  const cssAsset = html.match(/style\.css\?v=([^"']+)/)?.[1];
  const appAsset = html.match(/app\.js\?v=([^"']+)/)?.[1];
  assert.ok(cssAsset && worker.includes("./style.css?v=" + cssAsset));
  assert.ok(appAsset && worker.includes("./app.js?v=" + appAsset));
  assert.match(app, /serviceWorker\.register\('\.\/sw\.js\?v=20261212-expense-print-share-v1'\)/);
});

test("shared Budget context is saved per account and revalidated on refresh", () => {
  assert.match(app, /dayquest_budget_share_context_v1:/);
  assert.match(app, /function primeBudgetShareContext\(\)/);
  assert.match(app, /function restoreBudgetShareContextFromList\(items\)/);
  assert.match(app, /restoreBudgetShareContextFromList\(data\)/);
  assert.match(app, /This shared Budget is view only/);
});

test("Budget summary, view, and statement use the same actual-spend calculation", () => {
  assert.match(app, /function budgetActualTotal\(plan\)/);
  assert.equal((app.match(/actual=budgetActualTotal\(plan\)/g) ?? []).length, 2);
  assert.match(app, /function renderBudgetView\(\)[\s\S]*?actual=budgetActualTotal\(plan\)/);
  assert.match(app, /function budgetStatementHtml\(plan\)[\s\S]*?actual=budgetActualTotal\(plan\)/);
});

test("revoking or deleting shared Budgets cleans up the parent share record", () => {
  assert.match(app, /p_shared_budget_id:sharedId,p_member_id:null/);
  assert.match(app, /p_shared_budget_id:item\.shared_budget_id,p_member_id:null/);
});

test("recipient cached shared Budgets are removed after access disappears", () => {
  assert.match(app, /function syncKnownSharedBudgetCopies\(items\)/);
  assert.match(app, /dayquest_shared_budget_keys_v1:/);
  assert.match(app, /syncKnownSharedBudgetCopies\(data\)/);
  assert.match(app, /delete db\.budgetPlans\[saved\.budget_key\]/);
});

test("Budget landing page has Recent Budgets and a separate Create Budget page", () => {
  assert.match(html, /id="recentBudgetList"/);
  assert.match(html, /id="budgetCreatePage" class="panel budget-create-page"/);
  assert.match(html, /id="newBudgetBtn"[^>]*>＋ Create</);
  assert.match(app, /function openBudgetPlan\(key\)/);
  assert.match(app, /if\(t==='budgetCreatePage'\)renderBudgetCreatePage\(\)/);
});
test("Create Budget has compact date rows and editable Name Q R T columns", () => {
  for (const id of ["budgetName","budgetHeaderFrom","budgetHeaderTo","budgetHeaderSaveBtn","budgetLoadFromDate","budgetLoadToDate","budgetLoadShowBtn","budgetLoadDeleteBtn","budgetList","addBudgetRowBtn"]) assert.ok(html.includes('id="' + id + '"'));
  assert.ok(app.includes('class="budget-entry-head" role="row"'));
  assert.ok(app.includes('class="budget-entry-table" role="table"'));
  assert.ok(app.includes('class="budget-edit-row" role="row"'));
  for (const field of ["product","quantity","rate","total"]) assert.ok(app.includes('data-field="' + field + '"'));
  assert.match(app,/function updateBudgetRowFromInput\(event\)/);
});
test("Entering Total recalculates Rate or Quantity", () => {
  assert.ok(app.includes("if(field==='total')"));
  assert.ok(app.includes("row.rate=Number((total/quantity).toFixed(4))"));
  assert.ok(app.includes("row.quantity=Number((total/rate).toFixed(4))"));
});
test("Show finds historical purchases and loads them into editable Planned Products without editing original bills", () => {
  const show = app.slice(app.indexOf("async function showPurchasedProductsInBudget"), app.indexOf("async function deleteCurrentBudget"));
  assert.match(show,/renderBudgetPurchaseResults\(normalizedFrom,normalizedTo\)/);
  assert.match(show,/await importBudgetPurchasesToPlan\(\{fromShow:true,planKey:activeBudgetKey\}\)/);
  assert.doesNotMatch(show,/db\.purchaseBills\s*=/);
  assert.ok(html.includes('id="budgetPurchaseResults"'));
  assert.match(html,/budget-purchase-results/);
  const importer=app.slice(app.indexOf("async function importBudgetPurchasesToPlan"),app.indexOf("async function deleteCurrentBudget"));
  assert.match(importer,/plan\.rows\.push\(/);
  assert.match(importer,/sourcePurchaseKeys:/);
  assert.match(importer,/syncActiveSharedBudget\(\)/);
});
test("Budget planned rows have a selectable unit and unit-compatible actual matching", () => {
  assert.ok(app.includes('data-field="unit"'));
  assert.match(app,/function budgetRowMatchKey\(row\)[\s\S]*?row\.unit/);
  assert.match(app,/function budgetSpecsCompatible\(left,right\)/);
  assert.match(app,/unitConversionRatio\(row\.unit\|\|'pcs',group\.unit\|\|'pcs'\)/);
  assert.ok(app.includes("latestPurchaseRateForProduct(product,unit)"));
});
test("Product autosave persists row edits without saving uncommitted Budget header dates", () => {
  assert.match(app,/function persistBudgetEditorState\(syncShared=false\)/);
  assert.match(app,/localStorage\.setItem\('dayquest_v1',JSON\.stringify\(db\)\)/);
  assert.match(app,/queueCloudSave\(\)/);
  assert.ok(app.includes("options.productsOnly?plan.from"));
  assert.ok(app.includes("if(!options.productsOnly){plan.name=name;plan.from=from;plan.to=to}"));
  assert.doesNotMatch(app,/saveBudget\(\{silent:true,productsOnly:true\}\)/);
});
test("Invalid Budget rows show inline validation instead of silently appearing saved", () => {
  assert.ok(html.includes('id="budgetEditorStatus"'));
  assert.match(app,/function updateBudgetEditorValidation\(\)/);
  assert.match(app,/Enter a quantity greater than 0\./);
});
test("Older Budgets can be opened from All Budgets", () => {
  assert.ok(html.includes('id="budgetShowAllBtn"'));
  assert.ok(app.includes("showAllBudgetEntries?entries:entries.slice(0,8)"));
  assert.match(app,/allButton\.hidden=entries\.length===0/);
});
test("Budget deletion uses the branded confirmation dialog", () => {
  assert.match(app,/window\.dayQuestConfirm\('Delete Budget/);
  assert.doesNotMatch(app,/if\(!confirm\('Delete/);
});
test("Product Budget editor uses its Budget Hub title and Back navigation", () => {
  assert.ok(app.includes("budgetCreatePage:'Product Budget'"));
  assert.ok(app.includes("budgetSharePage:'Product Budget'"));
  assert.ok(app.includes("icons/budget.svg?v=20261126-budget-icon"));
  assert.ok(app.includes("const activeMenuTab=budgetChildPages.includes(t)?'budget':t"));
});

test("New Budget purchase filters remain blank until save, then default to the prior dates in the budget month", () => {
  const createPage = app.slice(app.indexOf("function renderBudgetCreatePage(savedPlanKey"), app.indexOf("function openBudgetProductRowFocus()"));
  assert.match(createPage, /if\(plan\)\{/);
  assert.match(createPage, /budgetPurchaseDefaultRange\(range\.from\)/);
  assert.match(createPage, /defaults\.from/);
  assert.match(createPage, /defaults\.to/);
  assert.match(app,/function budgetPurchaseDefaultRange\(startDate\)/);
  assert.match(app,/purchaseDefaults=budgetPurchaseDefaultRange\(from\)/);
});

test("Saving a new Budget keeps its selected key and refreshes Recent Budgets and the product table", () => {
  assert.match(app,/function currentBudgetPlan\(\)[\s\S]*?candidates=\[activeBudgetKey,select\?\.value\][\s\S]*?candidate\.startsWith\('budget:'\)/);
  assert.match(app,/let savedKey=activeBudgetKey/);
  assert.match(app,/renderBudget\(\);activeBudgetKey=savedKey/);
  assert.match(app,/renderBudgetCreatePage\(savedKey\);[\s\S]*?const reopenedPlan=db\.budgetPlans\?\.\[savedKey\]/);
  assert.match(app,/Budget is now in Recent Budgets/);
});
test("Budget editor actions are reachable after saving and have explicit handlers", () => {
  for (const [id,handler] of [
    ["budgetHeaderSaveBtn","saveBudgetHeader"],
    ["budgetLoadShowBtn","showPurchasedProductsInBudget"],
    ["budgetLoadDeleteBtn","deleteCurrentBudget"],
    ["addBudgetRowBtn","addBudgetRow"],
  ]) assert.match(app,new RegExp("\\$\\('" + id + "'\\)\\.addEventListener\\('click',\\s*" + handler + "\\)"));
  assert.ok(html.includes('id="budgetBackRecentBtn"'));
  assert.ok(app.includes("budgetBackRecentBtn"));
  assert.ok(app.includes('id="budgetList"')===false || html.includes('id="budgetList"'));
});

test("Historical purchases can be imported explicitly into Planned Products without changing actual purchase records", () => {
  assert.match(app,/function collectBudgetPurchaseRows\(from,to\)/);
  assert.match(app,/function budgetPurchaseImportPreview\(rows,plan\)/);
  const importer = app.slice(app.indexOf("async function importBudgetPurchasesToPlan"), app.indexOf("function budgetRowError"));
  assert.match(importer,/date:targetDate/);
  assert.match(importer,/sourcePurchaseKeys:/);
  assert.match(importer,/sourcePurchaseRange:/);
  assert.match(importer,/plan\.rows\.push\(/);
  assert.match(importer,/localSaveOnly\(\)/);
  assert.match(importer,/await syncActiveSharedBudget\(\)/);
  assert.match(app,/id="budgetImportPurchasesBtn"/);
  assert.match(app,/importButton\.addEventListener\('click',importBudgetPurchasesToPlan\)/);
  const show = app.slice(app.indexOf("function showPurchasedProductsInBudget"), app.indexOf("async function deleteCurrentBudget"));
  assert.match(show,/await importBudgetPurchasesToPlan\(\{fromShow:true,planKey:activeBudgetKey\}\)/);
});
test("Budget import prevents duplicate purchase rows and protects manually planned products", () => {
  const preview = app.slice(app.indexOf("function budgetPurchaseImportPreview"), app.indexOf("function renderBudgetPurchaseResults"));
  assert.match(preview,/sourcePurchaseKeys/);
  assert.match(preview,/importedKeys\.has/);
  assert.match(preview,/manualKeys/);
  assert.match(preview,/alreadyPlanned/);
  assert.match(app,/existingImportedRow/);
  assert.match(app,/sourcePurchaseDates:/);
});
test("Historical Budget import controls are responsive and assets are cache-version aligned", () => {
  assert.match(css,/#budgetCreatePage \.budget-purchase-import-actions/);
  assert.match(css,/#budgetCreatePage \.budget-import-purchases/);
  const cssAsset=html.match(/style\.css\?v=([^"']+)/)?.[1];
  const appAsset=html.match(/app\.js\?v=([^"']+)/)?.[1];
  assert.ok(cssAsset&&worker.includes("./style.css?v="+cssAsset));
  assert.ok(appAsset&&worker.includes("./app.js?v="+appAsset));
  assert.match(app,/serviceWorker\.register\('\.\/sw\.js\?v=20261212-expense-print-share-v1'\)/);
});

test("Filled Budget purchase date labels hide only the caption, never the date-entry control", () => {
  assert.match(css,/#budgetCreatePage \.budget-filter-date\.is-filled>span:not\(\.dq-date-wrap\)\{display:none!important\}/);
  assert.match(css,/#budgetCreatePage \.budget-filter-date>\.dq-date-wrap\{[\s\S]*?left:auto!important[\s\S]*?transform:none!important/);
});
test("Saved Budgets keep the previous-purchase filter available and normalize its values", () => {
  assert.match(app,/function budgetPurchaseDefaultRange\(startDate\)/);
  assert.match(app,/const purchaseDefaults=budgetPurchaseDefaultRange\(from\)/);
  assert.match(app,/syncDQDateDisplay\(\$\('budgetLoadFromDate'\)\)/);
  assert.match(app,/function showPurchasedProductsInBudget\(\)[\s\S]*?normalizeBudgetPurchaseDate\(from\)[\s\S]*?renderBudgetPurchaseResults\(normalizedFrom,normalizedTo\)/);
  const editor=app.slice(app.indexOf("function renderBudgetCreatePage"),app.indexOf("function openBudgetProductRowFocus"));
  assert.doesNotMatch(editor,/budgetPurchaseResults'\)\.hidden=true/);
});
test("Share and Details are enabled for a saved Budget before products are added", () => {
  assert.match(app,/\$\('budgetShareBtn'\)\.disabled=!plan\|\|readOnly\|\|shared/);
  assert.match(app,/\$\('budgetViewBtn'\)\.disabled=!plan;/);
  assert.match(app,/if\(\$\('budgetShareBtn'\)\)\$\('budgetShareBtn'\)\.disabled=!plan\|\|shared/);
  assert.match(app,/if\(\$\('budgetViewBtn'\)\)\$\('budgetViewBtn'\)\.disabled=!plan/);
});
test("A saved Budget editor displays a saved-state hint and counts only named products", () => {
  assert.match(app,/Product rows are editable\. Changes save as you type\./);
  assert.ok(app.includes("filter(row=>String(row.querySelector('[data-field=\"product\"]')?.value||'').trim())"));
});

test("Budget selection recovers a saved plan from the visible name and date range", () => {
  assert.match(app,/function budgetPlanMatchingCurrentHeader\(entries=budgetPlanEntries\(\)\)/);
  assert.match(app,/budgetPlanMatchingCurrentHeader\(entries\)\?\.\[0\]/);
  assert.match(app,/budgetPlanMatchingCurrentHeader\(entries\)\?\.\[0\]\|\|''/);
});

test("Budget purchase date controls do not receive conflicting full-width styles", () => {
  assert.match(css,/#budgetCreatePage \.budget-filter-date>input\{/);
  assert.match(css,/#budgetCreatePage \.budget-filter-date>\.dq-date-wrap>input\.dq-date-entry\{[\s\S]*?width:auto!important/);
  assert.match(css,/#budgetCreatePage \.budget-filter-date>\.dq-date-wrap>input\.dq-native-date-control\{[\s\S]*?position:absolute!important[\s\S]*?width:42px!important/);
  assert.doesNotMatch(css,/#budgetCreatePage \.budget-filter-date input\{/);
});
test("Budget start date automatically updates the previous-purchase range while keeping it editable", () => {
  assert.match(app,/function updateBudgetPurchaseRangeFromStartDate\(\)/);
  assert.match(app,/\$\('budgetHeaderFrom'\)\.addEventListener\('change',updateBudgetPurchaseRangeFromStartDate\)/);
  assert.match(app,/function budgetPurchaseDefaultRange\(startDate\)[\s\S]*?end\.setDate\(end\.getDate\(\)-1\)/);
  assert.match(app,/const initialPurchaseRange=budgetPurchaseDefaultRange\(\$\('budgetHeaderFrom'\)\.value\)/);
  assert.match(app,/\$\('budgetLoadFromDate'\)\.value=range\.from/);
  assert.match(app,/\$\('budgetLoadToDate'\)\.value=range\.to/);
});

test("Budget purchase filter calculates the correct prior-purchase range from ISO dates", () => {
  const source=app.match(/function budgetPurchaseDefaultRange\(startDate\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(source,"Budget range helper exists");
  const calculate=runInNewContext("(" + source + ")",{
    dateObj:value=>new Date(value+"T12:00:00"),
    today:()=>"2026-11-26",
  });
  assert.deepEqual({...calculate("2026-11-27")},{from:"2026-11-01",to:"2026-11-26"});
  assert.deepEqual({...calculate("2026-12-01")},{from:"2026-11-01",to:"2026-11-30"});
});
test("Budget custom date wrapper does not inherit caption positioning or offset", () => {
  assert.match(css,/#budgetCreatePage \.budget-filter-date>span:not\(\.dq-date-wrap\)/);
  assert.match(css,/#budgetCreatePage \.budget-filter-date>\.dq-date-wrap\{[\s\S]*?left:auto!important[\s\S]*?transform:none!important/);
  assert.match(css,/#budgetCreatePage \.budget-filter-date>\.dq-date-wrap>input\.dq-date-entry/);
});
test("Purchase form has a responsive mobile layout with touch-sized controls", () => {
  assert.match(css,/@media\(max-width:560px\)\{[\s\S]*?\.purchase-form\{[\s\S]*?\.purchase-lines-footer\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css,/\.purchase-line input,\.purchase-line select\{[\s\S]*?min-height:44px[\s\S]*?font-size:16px!important/);
  assert.match(css,/\.purchase-payment-grid input\{[\s\S]*?min-height:44px[\s\S]*?font-size:16px!important/);
  assert.match(html,/id="addPurchaseLine"[^>]*>＋ Add line</);
  for(const id of ["purchaseSupplier","purchaseBillNo","purchaseDate","purchaseAmountMode","purchaseDiscount","purchaseTransitCost","purchaseCashPaid","purchaseBankPaid","purchaseBillSubmit"])assert.ok(html.includes('id="'+id+'"'));
});

test("Show normalizes legacy purchase dates and loads matches into editable Planned Products", () => {
  assert.match(app,/function normalizeBudgetPurchaseDate\(value\)/);
  assert.match(app,/const date=normalizeBudgetPurchaseDate\(bill\?\.date\)/);
  assert.match(app,/Array\.isArray\(bill\.lines\)\?bill\.lines:\[\]/);
  const show=app.slice(app.indexOf("async function showPurchasedProductsInBudget"),app.indexOf("async function deleteCurrentBudget"));
  assert.match(show,/renderBudgetPurchaseResults\(normalizedFrom,normalizedTo\)/);
  assert.match(show,/await importBudgetPurchasesToPlan\(\{fromShow:true,planKey:activeBudgetKey\}\)/);
  assert.doesNotMatch(show,/alert\('No purchase products found/);
  const importer=app.slice(app.indexOf("async function importBudgetPurchasesToPlan"),app.indexOf("function budgetRowError"));
  assert.match(importer,/plan\.rows\.push\(/);
  assert.match(importer,/sourcePurchaseKeys:/);
  assert.match(importer,/Original purchase records and actual spending were not changed/);
});
test("Saved Budget always persists at least one editable blank product row", () => {
  const editor=app.slice(app.indexOf("function renderBudgetCreatePage"),app.indexOf("function openBudgetProductRowFocus"));
  assert.match(editor,/if\(!Array\.isArray\(plan\.rows\)\)plan\.rows=\[\]/);
  assert.match(editor,/if\(!plan\.rows\.length\)\{\s*plan\.rows=\[blankBudgetRow\(plan\.from\|\|today\(\)\)\]/);
  assert.match(editor,/if\(!readOnly\)\{try\{localStorage\.setItem\(/);
  assert.match(editor,/const rows=plan\.rows/);
  assert.match(app,/function saveBudgetHeader\(\)[\s\S]*?rows:\[blankBudgetRow\(from\)\]/);
});
test("Historical purchase date normalizer accepts ISO, display dates and legacy timestamps", () => {
  const parseSource=app.match(/function parseDQTypedDate\(raw\)\{[\s\S]*?\n\}/)?.[0];
  const normalizeSource=app.match(/function normalizeBudgetPurchaseDate\(value\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(parseSource&&normalizeSource);
  const normalize=runInNewContext("(()=>{"+parseSource+";"+normalizeSource+";return normalizeBudgetPurchaseDate})()");
  assert.equal(normalize("2026-11-26"),"2026-11-26");
  assert.equal(normalize("2026-11-26T00:00:00.000Z"),"2026-11-26");
  assert.equal(normalize("26-Nov-2026"),"2026-11-26");
  assert.equal(normalize("26/11/2026"),"2026-11-26");
});

test("Budget registry and current selection recover a saved plan even if its rows array is missing", () => {
  assert.match(app,/function budgetPlanEntries\(\)\{return Object\.entries\(db\.budgetPlans\|\|\{\}\)\.filter\(\(\[key,plan\]\)=>key\.startsWith\('budget:'\)&&plan&&typeof plan==='object'&&!Array\.isArray\(plan\)\)\}/);
  assert.match(app,/const plan=db\.budgetPlans\[key\];if\(!Array\.isArray\(plan\.rows\)\)plan\.rows=\[\]/);
});
test("Saving a Budget opens its exact key and persists an editable starter row", () => {
  assert.match(app,/function renderBudgetCreatePage\(savedPlanKey=''\)/);
  assert.match(app,/renderBudgetCreatePage\(savedKey\)/);
  assert.match(app,/const reopenedPlan=db\.budgetPlans\?\.\[savedKey\]/);
  assert.match(app,/plan\.rows=\[blankBudgetRow\(plan\.from\|\|today\(\)\)\]/);
  assert.match(app,/localStorage\.setItem\('dayquest_v1',JSON\.stringify\(db\)\)/);
  assert.match(app,/const rows=plan\.rows/);
});
test("Add Product restores a blank row when a saved Budget row list is empty", () => {
  const add=app.slice(app.indexOf("async function addBudgetRow"),app.indexOf("function updateBudgetRowFromInput"));
  assert.match(add,/budgetPlanForEditor\(key\)/);
  assert.match(add,/plan\.rows\.push\(blankBudgetRow/);
  assert.match(add,/persistBudgetEditorState\(true\)/);
  assert.doesNotMatch(add,/localSaveOnly\(\)|renderBudget\(\)/);
});
test("Show and import refresh the same exact selected Budget product table", () => {
  assert.match(app,/await importBudgetPurchasesToPlan\(\{fromShow:true,planKey:activeBudgetKey\}\)/);
  assert.match(app,/options\.planKey&&db\.budgetPlans\?\.\[options\.planKey\]/);
  assert.match(app,/renderBudgetCreatePage\(activeBudgetKey\);renderBudgetPurchaseResults\(from,to\)/);
});

test("Recent Budgets has separate Delete actions and hides them for recipient copies", () => {
  assert.match(app,/function canDeleteRecentBudget\(key\)/);
  assert.match(app,/function isRecipientBudgetCopy\(key\)/);
  assert.match(app,/data-budget-delete=/);
  assert.match(app,/\[data-budget-delete\]/);
  assert.match(app,/deleteBudgetByKey\(button\.dataset\.budgetDelete\)/);
  assert.match(app,/async function deleteBudgetByKey\(key\)/);
  assert.match(app,/dayquest_remove_budget_access/);
  assert.match(css,/#otherBudget \.budget-recent-item/);
});
test("Adding and editing Budget rows uses the active key and saves without a full app rerender", () => {
  assert.match(app,/function budgetPlanForEditor\(key=activeBudgetKey\)/);
  assert.match(app,/function persistBudgetEditorState\(syncShared=false\)/);
  const add=app.slice(app.indexOf("async function addBudgetRow"),app.indexOf("function updateBudgetRowFromInput"));
  assert.match(add,/budgetPlanForEditor\(key\)/);
  assert.match(add,/renderBudgetCreatePage\(key\)/);
  assert.doesNotMatch(add,/localSaveOnly\(\)|renderBudget\(\)/);
  const handlers=app.slice(app.indexOf("\$\('budgetList'\)\.addEventListener\('change'"),app.indexOf("\$\('purchaseDate'\)\.addEventListener"));
  assert.match(handlers,/persistBudgetEditorState\(false\)/);
  assert.match(handlers,/persistBudgetEditorState\(true\)/);
  assert.doesNotMatch(handlers,/saveBudget\(\{silent:true,productsOnly:true\}\)/);
});
test("Budget row inputs are saved as users type and retain edit permission state", () => {
  assert.match(app,/const plan=budgetPlanForEditor\(activeBudgetKey\);if\(!plan\|\|budgetPlanIsReadOnly\(activeBudgetKey\)\)return/);
  assert.match(app,/function budgetPlanIsReadOnly\(key\)/);
  assert.match(app,/queueCloudSave\(\)/);
  assert.match(css,/#budgetCreatePage \.budget-edit-row/);
});

test("Shared Budget Edit permission survives reload and keeps row editing enabled", () => {
  assert.match(app,/permission:activeSharedBudgetContext\.is_owner\?'owner':\(activeSharedBudgetContext\.permission==='edit'\?'edit':'view'\)/);
  assert.match(app,/permission:saved\.is_owner\?'owner':\(saved\.permission==='edit'\?'edit':'view'\)/);
  assert.match(app,/function budgetPlanIsReadOnly\(key\)/);
  assert.match(app,/permission!=='edit'/);
});

test("Budget Hub and all child pages show the Budget icon with the correct page title", () => {
  assert.match(app,/const budgetPages=new Set\(\['budget','otherBudget','budgetCreatePage','budgetViewPage','budgetSharePage','otherBudgetHub','generalBudgetPage','bazar','bazarCreatePage','bazarShoppingPage','bazarCheckoutPage'\]\)/);
  assert.match(app,/pageIcon\.src=isBudgetPage\?'icons\/budget\.svg\?v=20261126-budget-icon'/);
  assert.match(app,/const budgetTitles=\{budget:'Budget',otherBudget:'Product Budget'/);
  assert.match(app,/updatePageBalanceTitle\(document\.querySelector\('\.panel\.active'\)\?\.id\|\|t\)/);
  assert.match(html,/id="pageContextIcon"/);
});
test("View All is available for any saved Budgets and displays every migrated record", () => {
  assert.match(app,/const recent=showAllBudgetEntries\?entries:entries\.slice\(0,8\)/);
  assert.match(app,/allButton\.hidden=entries\.length===0/);
  assert.match(app,/function ensureLegacyBudgetPlans\(\)[\s\S]*?plan\.products[\s\S]*?plan\.items/);
  assert.match(app,/db\.budgetPlans\[newKey\]=\{\.\.\.plan,id,name:[\s\S]*?rows,/);
});
test("Planned Products render as a responsive accessible grid with editable controls", () => {
  const row=app.slice(app.indexOf("function budgetEditorRow"),app.indexOf("function renderBudgetComparison"));
  assert.match(row,/class="budget-edit-row" role="row"/);
  assert.match(row,/data-field="product"/);
  assert.match(row,/data-field="quantity"/);
  assert.match(row,/data-field="rate"/);
  assert.match(row,/data-field="total"/);
  assert.doesNotMatch(row,/<tr|<td/);
  const renderer=app.slice(app.indexOf("function renderBudgetCreatePage"),app.indexOf("function openBudgetProductRowFocus"));
  assert.match(renderer,/class="budget-entry-table" role="table"/);
  assert.match(renderer,/class="budget-entry-body" role="rowgroup"/);
  assert.match(css,/#budgetCreatePage \.budget-entry-head/);
  assert.match(css,/#budgetCreatePage \.budget-edit-row/);
  assert.match(css,/@media\(max-width:560px\)[\s\S]*?\.budget-number-cell small/);
});


test("Budget Hub routes to Bazar List and both Other Budget planning tools", () => {
  assert.match(html, /id="budget" class="panel budget-hub-page"/);
  assert.match(html, /data-go="bazar"/);
  assert.match(html, /data-go="otherBudgetHub"/);
  assert.match(html, /data-go="otherBudget"/);
  assert.match(html, /data-go="generalBudgetPage"/);
  assert.match(app, /const budgetChildPages=\[[^;]*'otherBudgetHub'[^;]*'bazarCheckoutPage'/);
});
test("Purchase Bazar List dropdown reliably collapses from its up arrow, outside click and Escape", () => {
  const helper=app.match(/function setPurchaseBazarDropdownOpen\(open\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(helper,"dropdown open-state helper exists");
  assert.match(helper,/menu\.hidden=!expanded/);
  assert.match(helper,/button\.setAttribute\('aria-expanded',String\(expanded\)\)/);
  const handlers=app.slice(app.indexOf("$('purchaseBazarDropdownToggle').addEventListener('click'"),app.indexOf("$('purchaseBazarListOptions').addEventListener('click'"));
  assert.match(handlers,/getAttribute\('aria-expanded'\)!=='true'/);
  assert.match(handlers,/setPurchaseBazarDropdownOpen\(opening\)/);
  assert.match(handlers,/document\.addEventListener\('pointerdown'/);
  assert.match(handlers,/!dropdown\.contains\(event\.target\)/);
  assert.match(handlers,/document\.addEventListener\('keydown'/);
  assert.match(handlers,/event\.key!=='Escape'/);
  assert.match(handlers,/setPurchaseBazarDropdownOpen\(false\)/);
  assert.match(css,/\.purchase-bazar-list-menu\[hidden\]\{display:none!important\}/);
});

test("Bazar List is optional, adds checked products without clearing manual lines, and then collapses", () => {
  assert.match(html, /id="purchaseBazarList"/);
  assert.match(html, /id="purchaseBazarDropdownToggle"/);
  assert.match(html, /id="purchaseBazarListMenu"[^>]*hidden/);
  assert.match(html, /id="purchaseBazarListOptions"/);
  assert.match(html, /id="purchaseBazarList"[^>]*hidden/);
  assert.match(html, /purchase-bazar-dropdown-arrow/);
  assert.ok(app.includes("function setPurchaseBazarDropdownOpen(open)"));
  assert.match(app, /purchaseBazarDropdownToggle.*aria-expanded/);
  assert.doesNotMatch(html, /Manual purchase/);
  assert.match(html, /id="bazarPurchasePicker"[^>]*hidden/);
  assert.doesNotMatch(html, /id="bazarReopenPicker"/);
  assert.match(html, /id="bazarPurchaseSelectAll"/);
  assert.match(html, /id="bazarAddSelectedProducts"/);
  assert.match(app, /function renderPurchaseBazarPicker\(listId,show=true\)/);
  assert.match(app, /panel\.hidden=!show/);
  const restore=app.slice(app.indexOf("function restorePurchaseDraft()"),app.indexOf("function resetPurchaseForm()"));
  assert.match(restore, /renderPurchaseBazarPicker\(draft\.bazarListId,false\)/);
  const startPurchase=app.slice(app.indexOf("async function startBazarPurchase"),app.indexOf("async function handlePurchaseBazarListChange"));
  assert.match(startPurchase, /resetPurchaseForm\(\)/);
  assert.doesNotMatch(startPurchase, /renderPurchaseBazarPicker|purchaseBazarList'\)\.value=String\(listId/);
  const selectList=app.slice(app.indexOf("async function handlePurchaseBazarListChange"),app.indexOf("async function addSelectedBazarProductsToPurchase"));
  assert.match(selectList, /renderPurchaseBazarPicker\(selected\)/);
  assert.match(app, /panel\.hidden=false/);
  assert.match(app, /data-bazar-purchase-item/);
  assert.match(app, /function loadPurchaseLinesFromBazarList\(listId\)/);
  assert.match(app, /selectedBazarItems/);
  assert.match(app, /bazarRemainingQty:remaining/);
  assert.match(app, /function addSelectedBazarProductsToPurchase\(\)/);
  assert.match(app, /\$\('bazarPurchasePicker'\)\.hidden=true;[\s\S]*?\$\('purchaseBazarList'\)\.value='';[\s\S]*?\$\('purchaseBazarList'\)\.dataset\.loadedListId='';/);
  assert.doesNotMatch(app.match(/async function handlePurchaseBazarListChange\(\)[\s\S]*?\n\}/)?.[0]||'', /Replace the current purchase lines|purchaseLines=\[defaultPurchaseLine\(\)\]/);
  assert.match(app, /bazarListId:sourceBazarList\?\.id\|\|linkedBazarListIds\[0\]/);
  assert.match(app, /renderPurchaseBazarPicker\(listId\)/);
  assert.match(app, /new Set\(\[previousBazarListId,values\.bazarListId,\.\.\.lines\.map\(line=>String\(line\.bazarListId\|\|''\)\)\]\.filter\(Boolean\)\)\.forEach\(listId=>syncBazarListPurchaseProgress\(listId\)\)/);
  assert.match(app, /syncBazarListPurchaseProgress\(b\.bazarListId\)/);
  assert.match(app, /data-bazar-purchase/);
  assert.doesNotMatch(app, /if\(sourceBazarList&&!supplierInput\)/);
  assert.match(app, /if\(unpaid>0&&db\.settings\.requireSupplierForDuePurchase&&!supplierInput\)/);
  assert.doesNotMatch(app, /bazarReopenPicker/);
  assert.doesNotMatch(html.match(/<section id="bazar" class="panel">[\s\S]*?<\/section>/)?.[0]||"", /Back to Budget/);
});

test("Bazar List picker shows each planned line amount and Grand Total across all items", () => {
  const amountSource=app.match(/function bazarListPlannedItemAmount\(item\)\{[\s\S]*?\n\}/)?.[0];
  const totalSource=app.match(/function bazarListGrandTotal\(list\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(amountSource,"planned item amount helper exists");
  assert.ok(totalSource,"Bazar List grand total helper exists");
  const amount=runInNewContext("(" + amountSource + ")",{bazarPlanAmount:(q,r)=>Number((Math.max(0,Number(q)||0)*Math.max(0,Number(r)||0)).toFixed(2)),latestPurchaseRateForProduct:()=>null});
  const total=runInNewContext("(" + totalSource + ")",{bazarListPlannedItemAmount:amount});
  const items=[{product:"Rice",plannedQty:5,plannedRate:70,plannedAmount:350},{product:"Oil",plannedQty:2,plannedRate:180,plannedAmount:360},{product:"Tea",plannedQty:1,plannedRate:150,plannedAmount:150},{product:"Sugar",plannedQty:2,plannedRate:130,plannedAmount:260}];
  assert.equal(total({items}),1120);
  assert.equal(total({items:[...items,{product:"",plannedAmount:999}]}),1120);
  assert.equal(total({items:items.map(item=>({...item,purchasedQty:item.plannedQty}))}),1120);
  const picker=app.slice(app.indexOf("function renderPurchaseBazarPicker"),app.indexOf("function loadPurchaseLinesFromBazarList"));
  assert.match(picker,/bazarPurchaseGrandTotal/);
  assert.match(picker,/bazarListGrandTotal\(list\)/);
  assert.match(picker,/bazarListPlannedItemAmount\(item\)/);
  assert.ok(html.includes('id="bazarPurchaseGrandTotal"'));
  assert.match(css,/\.bazar-purchase-grand-total/);
});

test("Bazar List overview and Purchase Form dropdown share Pending-first ordering", () => {
  const progressSource=app.match(/function bazarListProgress\(list\)\{[\s\S]*?\n\}/)?.[0];
  const sortSource=app.match(/function sortBazarListsByProgress\(lists\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(progressSource, "bazarListProgress helper exists");
  assert.ok(sortSource, "shared Bazar List sorting helper exists");
  const progress=runInNewContext("(" + progressSource + ")");
  const sort=runInNewContext("(" + sortSource + ")", {bazarListProgress:progress});
  const pendingOld={id:"pending-old",updatedAt:"2026-12-01",items:[{plannedQty:5,purchasedQty:0}]};
  const pendingNew={id:"pending-new",updatedAt:"2026-12-03",items:[{plannedQty:2,purchasedQty:0}]};
  const partial={id:"partial",updatedAt:"2026-12-09",items:[{plannedQty:10,purchasedQty:5},{plannedQty:4,purchasedQty:0}]};
  const completed={id:"completed",updatedAt:"2026-12-10",items:[{plannedQty:10,purchasedQty:10}]};
  assert.equal(progress(partial).statusLabel, "1/2 purchased");
  assert.deepEqual(Array.from(sort([completed,partial,pendingOld,pendingNew])).map(item=>item.id), ["pending-new","pending-old","partial","completed"]);
  assert.match(app, /const lists=sortBazarListsByProgress\(db\.bazarLists\.filter/);
  assert.match(app, /const lists=sortBazarListsByProgress\(db\.bazarLists\)/);
  assert.match(app, /progress\.statusRank===0\?progress\.pending\.length\+' pending':progress\.statusLabel/);
});
test("Purchase Form hides Category and Type and reads classification from the Product List", () => {
  const template=app.match(/function purchaseLineTemplate\(line,index\)\{[\s\S]*?function applyPurchaseLineAmount/);
  assert.ok(template);
  assert.doesNotMatch(template[0], /pl-category|pl-product-type|Product type|Category <select/);
  assert.match(html, /id="addProductCatalogForm"/);
  assert.match(html, /id="productCatalogSettingsList"/);
  assert.match(html, /id="newProductCatalogCategory"/);
  assert.match(html, /id="newProductCatalogType"/);
  assert.match(app, /function renderProductCatalogSettings\(\)/);
  assert.match(app, /function ensureProductCatalogEntry\(/);
  assert.match(app, /function defaultPurchaseLine\(product=''\)[\s\S]*?category:'Uncategorised',productType:'Other'/);
  assert.match(app, /line\.category=String\(defaults\?\.category\|\|'Other'\)/);
  assert.match(app, /productMasterDefaults\(l\.product\)\|\|\{\}/);
});
test("Product List and Product Dictionary are combined into one bilingual Product Catalogue", () => {
  assert.match(html, /summary>Product Catalogue<\/summary>/);
  assert.doesNotMatch(html, /Product Dictionary · English \/ বাংলা/);
  assert.doesNotMatch(html, /id="productDictionaryList"|id="addProductDictionaryForm"|id="productDictionarySearch"/);
  assert.match(html, /id="newProductCatalogName"/);
  assert.match(html, /id="newProductCatalogBangla"/);
  assert.match(html, /id="newProductCatalogCategory"/);
  assert.match(html, /id="newProductCatalogType"/);
  assert.match(html, /id="newProductCatalogMeal"/);
  assert.match(app, /function renderProductDictionary\(\)\{renderProductCatalogSettings\(\)\}/);
  assert.match(app, /function syncProductCatalogEntry\(entry\)/);
  assert.match(app, /function normalizeUnifiedProductCatalog\(\)/);
  assert.match(app, /normalizePurchaseBillNumbers\(\);[\s\S]*?normalizeUnifiedProductCatalog\(\);/);
  assert.match(app, /db\.settings\.productCatalogueUnifiedV1=true/);
  assert.match(app, /data-product-catalog-bangla/);
  assert.match(app, /data-product-catalog-meal/);
});
test("Default product categories and types are assigned automatically", () => {
  assert.match(app, /const DEFAULT_PRODUCT_CATEGORIES=\[/);
  assert.match(app, /const DEFAULT_PRODUCT_TYPES=\[/);
  assert.match(app, /function defaultProductClassification\(english,bangla=''\)/);
  assert.match(app, /category:'Staples',productType:'Grains & Flour',meal:true/);
  assert.match(app, /category:'Vegetables',productType:'Vegetables',meal:true/);
  assert.match(app, /category:'Household',productType:'Cleaning Supplies',meal:false/);
  assert.match(app, /category:'Assets',productType:'Assets',meal:false/);
  assert.match(app, /const savedCategory=legacyCategory&&\(!firstUnifiedMigration/);
  assert.match(app, /const historyFor=product=>/);
  assert.match(app, /normalizePurchaseBillNumbers\(\);[\s\S]*?normalizeUnifiedProductCatalog\(\);/);
});
test("Meals defaults follow product classification and preserve saved user choices", () => {
  assert.match(app, /const updateMealDefault=\(\)=>\{[\s\S]*?productDictionaryMatch\(english\)\|\|productDictionaryMatch\(bangla\)/);
  assert.match(app, /meal:typeof item\?\.meal==='boolean'\?item\.meal:defaults\.meal/);
  assert.match(app, /firstUnifiedMigration&&db\.settings\.mealDictionaryDefaultsApplied===true&&storedMeal===true&&guessed\.meal===false\?false:storedMeal/);
  assert.match(app, /current\.meal=!!row\.querySelector\('\[data-product-catalog-meal\]'\)\?\.checked/);
  assert.match(app, /db\.settings\.productCatalogueUnifiedV1=true/);
});
test("Reports use Product List Category and Type and Bazar List exports include both fields", () => {
  assert.match(app, /productMasterDefaults\(l\.product\)\?\.productType\|\|l\.productType/);
  assert.match(app, /category:String\(productMasterDefaults\(line\.product\)\?\.category/);
  assert.match(app, /type:String\(productMasterDefaults\(line\.product\)\?\.productType/);
  assert.match(app, /function bazarListReportDocumentHtml\(list\)/);
  assert.match(app, /<th>Category<\/th><th>Type<\/th>/);
  assert.match(app, /function exportBazarListReport\(format,listId=activeBazarListId\)/);
  assert.match(app, /data-bazar-report-excel/);
  assert.match(app, /data-bazar-report-pdf/);
  assert.match(app, /exportBazarListReport\('excel',reportExcel\.dataset\.bazarReportExcel\)/);
  assert.match(app, /exportBazarListReport\('pdf',reportPdf\.dataset\.bazarReportPdf\)/);
  assert.match(html, /id="bazarReportExcel"/);
  assert.match(html, /id="bazarReportPdf"/);
});
test("Bazar List uses saved purchase bills and preserves partially purchased history", () => {
  assert.match(app, /function confirmBazarCheckout\(\)/);
  assert.match(app, /db\.purchaseBills\.unshift\(bill\)/);
  assert.match(app, /bazarListId:list\.id/);
  assert.match(app, /preservedPurchased/);
  assert.match(app, /function renderBazarShopping\(\)[\s\S]*?bazarPurchasedSummary/);
  assert.match(html, /id="bazarPurchasedSummary"/);
});
test("Bazar counter checkout supports current shop, positive rates and live item payment splits", () => {
  assert.match(html, /id="bazarCurrentShopName"/);
  assert.match(html, /id="bazarApplyCurrentShop"/);
  assert.match(app, /bazarApplyCurrentShop[\s\S]*?quantity>0&&shopField/);
  assert.ok(app.includes("if(!(item.rate>0)||!Number.isFinite(item.rate))"));
  assert.match(app, /data-bazar-line-payment/);
  assert.match(app, /allocateBazarLinePayments\(previewItems,group\.cash,group\.bank\)/);
  assert.match(html, /distributed across shop bills in list order/);
});

test("Bazar planned product rows auto-fill previous rate and support editable rate/amount calculations", () => {
  const amountSource=app.match(/function bazarPlanAmount\(quantity,rate\)\{[\s\S]*?\n\}/)?.[0];
  const rateSource=app.match(/function bazarPlanRateFromAmount\(amount,quantity\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(amountSource&&rateSource);
  const calculations=runInNewContext("(()=>{"+amountSource+";"+rateSource+";return {bazarPlanAmount,bazarPlanRateFromAmount}})()");
  assert.equal(calculations.bazarPlanAmount(3,42.5),127.5);
  assert.equal(calculations.bazarPlanRateFromAmount(127.5,3),42.5);
  assert.equal(calculations.bazarPlanRateFromAmount(100,0),0);
  const row=app.slice(app.indexOf("function bazarPlanRow(item={})"),app.indexOf("function createBazarList()"));
  assert.match(row,/data-bazar-plan-rate/);
  assert.match(row,/data-bazar-plan-amount/);
  assert.match(row,/previous\?\.converted\?Math\.max\(0,Number\(previous\.rate\)\|\|0\):0/);
  assert.match(row,/data-bazar-plan-last-rate/);
  assert.match(row,/changedField==='amount'[\s\S]*?bazarPlanRateFromAmount/);
  assert.match(row,/changedField==='rate'[\s\S]*?bazarPlanAmount/);
  assert.match(app,/plannedRate:Math\.max\(0,Number\(row\.querySelector\('\[data-bazar-plan-rate\]'\)/);
  assert.match(app,/plannedAmount:Math\.max\(0,Number\(row\.querySelector\('\[data-bazar-plan-amount\]'\)/);
  assert.match(app,/const plannedCost=item\.plannedAmount!==undefined/);
  assert.match(css,/#bazarCreatePage \.bazar-plan-row\{[\s\S]*?min-width:570px/);
  assert.match(css,/#bazarCreateItems\{display:block[\s\S]*?overflow-x:auto/);
});
test("Bazar List offers saved products and displays latest purchase rate, date and supplier", () => {
  assert.ok(app.includes("function renderProductNameSuggestions(){"));
  assert.ok(app.includes("db.productNames.forEach(name=>"));
  assert.ok(app.includes("supplier:String(bill.supplier||'')"));
  assert.ok(app.includes("function bazarPreviousPurchaseRateLabel(product,unit)"));
  assert.ok(app.includes("data-bazar-plan-last-rate"));
  assert.ok(app.includes("data-bazar-last-rate"));
  assert.ok(app.includes("data-bazar-extra-last-rate"));
  assert.ok(css.includes(".bazar-previous-rate"));
});
test("Bazar Shopping pre-fills a compatible previous rate but keeps the field editable", () => {
  assert.ok(app.includes("suggestedRate=!savedRate&&previous?.converted?Number(previous.rate):0"));
  assert.ok(app.includes("item.rateSource=rateInput?.dataset.userEdited==='true'?'manual':rateInput?.dataset.previousRate==='true'?'previous'"));
  assert.ok(app.includes("function updateBazarExtraProductReference(row)"));
  assert.ok(app.includes("event.target.dataset.userEdited='true'"));
});
test("Bazar checkout groups bills by shop and keeps Cash, Bank and Due within each bill", () => {
  assert.match(app, /function bazarCheckoutGroups\(list\)/);
  assert.match(app, /function allocateBazarLinePayments\(items,cashTarget,bankTarget\)/);
  assert.match(app, /cashPaid:group\.cash,bankPaid:group\.bank,credit:due/);
  assert.match(app, /const cashError=paymentBalanceError\('Cash',cashTotal\),bankError=paymentBalanceError\('Bank',bankTotal\)/);
});
test("Bazar lists and General Budgets normalize after cloud restore", () => {
  assert.match(app, /function normalizeBudgetPlanningCollections\(\)/);
  assert.match(app, /normalizeBudgetPlanningCollections\(\);[\s\S]*?db\.suppliers=/);
  assert.match(app, /db\.bazarLists=\(Array\.isArray\(db\.bazarLists\)/);
});
test("General Budgets can link regular expenses, purchase bills and Bazar checkouts", () => {
  assert.match(html, /id="expenseGeneralBudget"/);
  assert.match(html, /id="purchaseGeneralBudget"/);
  assert.match(html, /id="bazarGeneralBudget"/);
  assert.match(app, /generalBudgetId:layout\.generalBudget\?\(\$\('expenseGeneralBudget'\)\?\.value\|\|''\):\(existingExpense\?\.generalBudgetId\|\|''\)/);
  assert.match(app, /generalBudgetId:\$\('purchaseGeneralBudget'\)\?\.value/);
  assert.match(app, /generalBudgetId:list\.generalBudgetId\|\|''/);
  assert.match(app, /function generalBudgetActual\(plan\)/);
});
test("Meals applies member date eligibility and preserves daily checkbox history", () => {
  assert.match(app, /function mealMemberEnabled\(member,date\)\{return mealPersonInDateRange\(member,date,false\)/);
  assert.match(app, /function mealPersonInDateRange\(name,date,isGuest=false\)/);
  assert.match(app, /data-meal-count=/);
  assert.match(app, /const ownChecked=enabled\?mealCountFromChecks\(count,savedChecks\):0/);
  assert.match(app, /db\.mealPlan\.memberStatus\[date\]\[member\]=toggle\.checked;save\(\);renderMeals\(\)/);
  assert.doesNotMatch(app, /if\(toggle\.checked\)\{db\.mealPlan\.memberChecks/);
  const countSource=app.match(/function mealCountFromChecks\(count,saved\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(countSource);
  const mealCount=runInNewContext("(()=>{"+countSource+";return mealCountFromChecks})()");
  assert.equal(mealCount(3,[true,false,true]),2);
  assert.equal(mealCount(3,undefined),3);
  assert.equal(mealCount(0,[]),0);
});
test("Meals assigns each guest to one member and counts a guest only once", () => {
  assert.match(app, /function mealGuestAssignedHost\(guest\)/);
  assert.match(app, /return db\.familyMembers\.find\(member=>names\.some/);
  assert.match(app, /function mealMemberGuestNames\(member,date\)[\s\S]*?mealGuestAssignedTo\(guest,member\)/);
  assert.match(app, /function mealGuestCheckState\(guest,member,date\)[\s\S]*?record\?\.state/);
  assert.match(app, /guestChecks\[date\]\[guest\]=\{state:/);
  assert.match(app, /Host Member<select data-meal-assign-guest=/);
  assert.match(app, /Host member <select data-report-meal-assign-guest=/);
  assert.match(html, /Member &amp; Guest Meal Dates/);
  assert.match(app, /data-meal-person-start/);
  assert.match(css, /meal-guest-host-field select/);
  const hostSource=app.match(/function mealGuestAssignedHost\(guest\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(hostSource);
  const guestHost=runInNewContext("(()=>{"+hostSource+";return mealGuestAssignedHost})()",{
    db:{familyMembers:["A","B"],mealPlan:{guestAssignments:{guest:["A","B"]}}},
    mealPersonKey:name=>String(name||"").trim().toLowerCase()
  });
  assert.equal(guestHost("Guest"),"A");
});
test("Dashboard Layout can independently hide and show all eight existing Dashboard sections", () => {
  const sections = [
    ["quickExpenses", "overviewSectionQuickExpenses"],
    ["accountTotals", "overviewSectionAccountTotals"],
    ["incomeTotals", "overviewSectionIncomeTotals"],
    ["quickSuppliers", "overviewQuickSuppliersPanel"],
    ["todayActivity", "overviewSectionActivity"],
    ["quickActions", "overviewSectionQuickActions"],
    ["recentExpenses", "overviewSectionRecentExpenses"],
    ["todayQuests", "overviewSectionTodayQuests"],
  ];
  assert.match(html, /id="dashboardLayoutSettingsList"/);
  assert.match(html, /id="dashboardLayoutShowAll"/);
  assert.match(html, /id="dashboardLayoutReset"/);
  for (const [key, elementId] of sections) {
    assert.match(app, new RegExp("key:'" + key + "'"));
    assert.match(app, new RegExp("elementId:'" + elementId + "'"));
    assert.match(html, new RegExp('id="' + elementId + '"'));
  }
  assert.match(app, /function dashboardLayoutStorageKey\(\)[\s\S]*?cloudUser\?\.id/);
  assert.match(app, /localStorage\.setItem\(dashboardLayoutStorageKey\(\),JSON\.stringify\(normalized\)\)/);
  assert.match(app, /node\.hidden=!visible/);
  assert.match(app, /renderDashboardLayoutSettings\(\);/);
  assert.match(app, /renderSalesMemoList\(\);applyDashboardSectionVisibility\(\);/);
  assert.match(css, /\.dashboard-layout-settings-list\{display:grid/);
  assert.match(css, /\.dashboard-layout-toggle\{min-height:44px/);
  assert.match(html, /Choose which sections appear on this device's Dashboard/);
});
test("Expenses use the default name, rate, quantity, amount and payment layout with collapsed optional details", () => {
  const formStart = html.indexOf('<form id="expenseForm"');
  const formEnd = html.indexOf('</form>', formStart);
  const form = formStart >= 0 && formEnd >= formStart ? html.slice(formStart, formEnd + 7) : "";
  assert.ok(form, "Expense form exists");
  assert.ok(form.includes('id="expenseAmount"') && form.includes('required'));
  assert.ok(form.includes('<details id="expenseMoreDetails"'));
  assert.ok(form.includes('summary>More Details'));
  assert.ok(form.includes('id="paymentType"><option>Cash</option><option>Bank</option><option>Due</option>'));
  assert.ok(form.includes('id="dueFields" class="due-fields" hidden'));
  assert.ok(!form.includes('class="hint') && !form.includes('placeholder='));
  assert.ok(!form.includes('expense-cost-hint'));
  assert.ok(app.includes("$('expenseAmount').oninput"));
  assert.ok(form.includes('data-expense-layout-field="expenseName"'));
  assert.ok(form.includes('data-expense-layout-field="rate"'));
  assert.ok(form.includes('data-expense-layout-field="quantity"'));
  assert.ok(form.includes('data-expense-layout-field="paymentType"'));
  assert.match(app,/function normalizeExpenseFormLayout\(/);
  assert.match(app,/function applyExpenseFormLayout\(/);
  assert.match(app,/function saveExpenseFormLayout\(/);
  assert.match(app,/function setupExpenseFormLayoutSettings\(/);
  assert.match(app,/if\(layout\.rate\)amount=Number\(\(quantity\*rate\)\.toFixed\(2\)\)/);
  assert.ok(app.includes("paymentBalanceError(outgoingMethod,amount"));
  assert.ok(app.includes("expenseSettledAmount(existing)"));
  assert.ok(app.includes("amount<settled"));
});


test("Expense Name is typeable with suggestions from its separate saved expense-name list", () => {
  const formStart = html.indexOf('<form id="expenseForm"');
  const formEnd = html.indexOf('</form>', formStart);
  const form = formStart >= 0 && formEnd >= 0 ? html.slice(formStart, formEnd + 7) : "";
  assert.ok(form.includes('<input id="expenseName" type="text" list="expenseNameSuggestions"'));
  assert.ok(form.includes('<datalist id="expenseNameSuggestions"></datalist>'));
  assert.ok(!form.includes('id="addExpenseName"'));
  assert.ok(app.includes("function normalizeExpenseName(value)"));
  assert.ok(app.includes("function resolveExpenseName(value)"));
  assert.ok(app.includes("function registerExpenseName(value)"));
  assert.ok(app.includes("const name=resolveExpenseName($('expenseName').value)"));
  assert.ok(app.includes("registerExpenseName(name)"));
  const suggestionStart = app.indexOf("function renderExpenseNameSuggestions()");
  const suggestionEnd = app.indexOf("\n}", suggestionStart);
  const suggestions = suggestionStart >= 0 && suggestionEnd >= 0 ? app.slice(suggestionStart, suggestionEnd + 2) : "";
  assert.ok(suggestions.includes("db.expenseNames"));
  assert.ok(!/productDictionary|productNames/.test(suggestions));
});
test("Expense Form Layout defaults are retained and each optional field can be selected in Settings", () => {
  for (const id of ["expenseFormLayoutSettingsList","expenseFormLayoutReset"]) assert.ok(html.includes('id="'+id+'"'));
  assert.ok(html.includes("<h3>Expense Form Layout</h3>"));
  for (const key of ["expenseName","rate","quantity","expenseAmount","paymentType","costOwner","unit","generalBudget","category","date","note"]) {
    assert.ok(app.includes("key:'"+key+"'"),"missing layout field "+key);
    assert.ok(html.includes('data-expense-layout-field="'+key+'"'),"field is not controlled by layout: "+key);
  }
  const defaults=app.slice(app.indexOf("const EXPENSE_FORM_LAYOUT_FIELDS="),app.indexOf("function normalizeExpenseFormLayout"));
  for(const key of ["expenseName","expenseAmount","paymentType"]) assert.ok(defaults.includes("key:'"+key+"'")&&defaults.includes("required:true"));
  for(const key of ["rate","quantity","costOwner","unit"]) assert.ok(defaults.includes("key:'"+key+"'")&&defaults.includes("defaultVisible:true"));
  for(const key of ["generalBudget","category","date","note"]) assert.ok(defaults.includes("key:'"+key+"'")&&defaults.includes("defaultVisible:false"));
  assert.match(defaults,/key:'moreDetails',label:'More Details',defaultVisible:false,section:true/);
  for(const key of ["costOwner","generalBudget","category","date","note"]) assert.match(defaults,new RegExp("key:'"+key+"'[^}]*moreDetailsField:true"));
  assert.ok(app.includes("db.settings.expenseFormLayout=normalized"));
  assert.ok(app.includes("node.hidden=normalized[node.dataset.expenseLayoutField]===false"));
  assert.match(app,/data-expense-layout-toggle="\$\{field.key\}"/);
  assert.match(app,/sectionVisible=normalized\.moreDetails!==false/);
  assert.match(app,/details\.hidden=!sectionVisible\|\|!hasVisibleField/);
  assert.match(app,/expense-form-layout-section-toggle/);
  assert.match(app,/expense-form-layout-subtoggle/);
  const formStart=html.indexOf('<form id="expenseForm"');
  const detailStart=html.indexOf('<details id="expenseMoreDetails"',formStart);
  const unitStart=html.indexOf('data-expense-layout-field="unit"',formStart);
  assert.ok(unitStart>formStart&&unitStart<detailStart,"Unit must appear before More Details");
  assert.match(app,/expenseFormLayoutVersion!==2/);
  assert.match(app,/expenseFormLayout\.unit=true/);
  assert.ok(css.includes(".expense-rate-quantity-grid"));
  assert.ok(css.includes(".expense-form-layout-list"));
});
test("Menu Layout defaults to the requested groups and pages and supports independent visibility", () => {
  const navStart = html.indexOf('<nav id="sideNav"');
  const navEnd = html.indexOf('</nav>', navStart);
  const nav = navStart >= 0 && navEnd >= navStart ? html.slice(navStart, navEnd) : "";
  assert.ok(nav.includes('data-menu-section="overview"'));
  assert.equal(nav.includes('side-menu-section-number'), false);
  for (const number of ['01','02','03','04','05','06','07']) assert.equal(nav.includes('>'+number+'</span>'), false);
  assert.equal(app.includes('side-menu-section-number'), false);
  assert.equal(app.includes('number.textContent=String(index+1)'), false);
  assert.ok(nav.includes('data-menu-item="overview-dashboard" data-tab="home"'));
  assert.ok(nav.includes('data-menu-item="transactions-expenses" data-tab="expenseEntries"'));
  assert.ok(nav.includes('data-menu-item="transactions-income" data-tab="income"'));
  assert.ok(nav.includes('data-menu-item="transactions-sales" data-tab="sales"'));
  assert.ok(nav.includes('data-menu-item="setup-profile" data-tab="profile"'));
  assert.ok(nav.includes('data-menu-item="setup-settings" data-tab="settings"'));
  assert.ok(nav.includes('Profile &amp; Setting</span>'));
  assert.ok(nav.includes('data-menu-item="operations-inventory" data-tab="inventory"'));
  assert.ok(nav.includes('data-menu-item="operations-budget" data-tab="budget"'));
  assert.ok(nav.includes('data-menu-item="reports-all" data-report-go="all"'));
  for (const key of ["accounts","family"]) assert.ok(nav.includes('data-menu-section="'+key+'"'));
  assert.equal(nav.includes('accounts-outstanding'), false);
  assert.equal(nav.includes('data-tab="accountDueSettlement"'), false);
  const accountMenu = app.match(/const MENU_LAYOUT_SECTIONS=\[([\s\S]*?)\];/)?.[1] || "";
  assert.equal(accountMenu.includes("accounts-outstanding"), false);

  assert.ok(html.includes('id="menuLayoutSettingsList"'));
  assert.ok(html.includes('id="menuLayoutShowAll"'));
  assert.ok(html.includes('id="menuLayoutReset"'));
  assert.ok(html.includes('class="settings-card menu-layout-settings-card"'));
  assert.ok(css.includes(".menu-layout-settings-card>summary::after{content:'＋'"));
  assert.ok(css.includes(".menu-layout-settings-card[open]>summary::after{content:'−'"));
  assert.ok(css.includes(".menu-layout-group-summary::after{content:'＋'"));
  assert.ok(css.includes(".menu-layout-group-details[open]>.menu-layout-group-summary::after{content:'−'"));
  assert.match(app, /const expandedGroups=new Set/);
  assert.match(app, /data-menu-layout-group-details=/);
  assert.match(app, /data-menu-group-toggle=/);
  assert.match(app, /data-menu-item-toggle=/);
  assert.match(app, /aria-label="Show \$\{esc\(section\.label\)\} in menu"/);
  assert.match(app, /const SIDE_MENU_DEFAULT_ORDER=\['overview','transactions','setup','operations','reports','accounts','family'\]/);
  assert.match(app, /const MENU_LAYOUT_SECTIONS=\[/);
  assert.match(app, /function menuLayoutDefaults\(\)/);
  assert.match(app, /const groups=\{overview:true,transactions:true,setup:true,operations:true,reports:true,accounts:false,family:false\}/);
  assert.match(app, /'transactions-purchase','transactions-quick-expenses','operations-production'/);
  assert.match(app, /'reports-members','reports-production','reports-cost','reports-income','reports-sales','reports-creditors','reports-debitors','reports-assets','reports-purchase'/);
  assert.match(app, /const items=Object\.fromEntries\(MENU_LAYOUT_SECTIONS\.flatMap/);
  assert.ok(!app.includes("'reports-all'].forEach"));
  assert.match(app, /groups\.setup=true;items\['setup-settings'\]=true/);
  assert.match(app, /section\.key==='setup'\?'disabled':''/);
  assert.match(app, /item\.key==='setup-settings'\?'disabled':''/);
  assert.match(app, /function applyMenuLayoutVisibility\(/);
  assert.match(app, /function renderMenuLayoutSettings\(/);
  assert.match(app, /function saveMenuLayoutVisibility\(/);
  assert.match(app, /function setupMenuLayoutSettings\(/);
  assert.match(app, /dayquest_menu_layout_v1/);
  assert.match(app, /setupMenuLayoutSettings\(\);applyMenuLayoutVisibility\(\)/);
  assert.match(css, /\.menu-layout-settings-list\{display:grid/);
  assert.match(css, /#sideNav \[data-menu-item\]\[hidden\]\{display:none!important\}/);
  assert.match(css, /menu-layout-group-toggle input:disabled/);
});
test("A supplier's opening balance, repayments and new due purchase combine into one correct remaining total", () => {
  const openingSource=app.match(/function openingBalanceRemainingAt\(item,asOfDate=today\(\)\)\{[\s\S]*?\n\}/)?.[0];
  const partySource=app.match(/function accountPartyBalance\(recentAmount,openingItems,asOfDate=today\(\)\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(openingSource&&partySource);
  const calculate=runInNewContext("(()=>{"+openingSource+";"+partySource+";return accountPartyBalance})()",{today:()=>"2026-12-10"});
  const result=calculate(1350,[{amount:6800,date:"2026-01-01",settlements:[{amount:5000,date:"2026-12-05"}]}],"2026-12-10");
  assert.equal(result.openingOriginal,6800);
  assert.equal(result.openingPaid,5000);
  assert.equal(result.openingRemaining,1800);
  assert.equal(result.recent,1350);
  assert.equal(result.total,3150);
});

test("Creditors and Debtors combine balances per party and expand details only when requested", () => {
  for (const [page,total,recent,history,nextPage] of [
    ["creditors","creditorPageTotal","creditorPageRecentList","creditorPageHistoryList","debitors"],
    ["debitors","debtorPageTotal","debtorPageRecentList","debtorPageHistoryList","expenseEntries"],
  ]) {
    const start=html.indexOf('<section id="'+page+'"');
    const end=html.indexOf('<section id="'+nextPage+'"',start);
    assert.ok(start>=0 && end>start,"account panel exists: "+page);
    const panel=html.slice(start,end);
    for (const id of [total,recent,history]) assert.ok(panel.includes('id="'+id+'"'),"missing "+id);
    assert.equal((panel.match(/<details class="creditor-page-collapse">/g)||[]).length,1,"only history is a separate collapsed section");
    assert.ok(!panel.includes('creditorPageStartingList')&&!panel.includes('debtorPageStartingList'));
  }
  assert.match(app,/function accountPartyKey\(value\)/);
  assert.match(app,/const supplierGroups=new Map\(\)/);
  assert.match(app,/openingItems:\[\]/);
  assert.match(app,/class="creditor-page-party"/);
  assert.match(app,/data-creditor-total=/);
  assert.match(app,/data-opening-balance="debtor"/);
  assert.match(app,/data-debtor-income=/);
  assert.match(app,/data-debtor-expense=/);
  assert.ok(css.includes("#creditors .creditor-page-party>summary"));
  assert.ok(css.includes("#debitors .creditor-page-party>summary"));
});

test("Menu and Expense entry assets and service worker cache versions match", () => {
  const cssAsset=html.match(/style\.css\?v=([^"']+)/)?.[1];
  const appAsset=html.match(/app\.js\?v=([^"']+)/)?.[1];
  assert.ok(cssAsset&&worker.includes("./style.css?v="+cssAsset));
  assert.ok(appAsset&&worker.includes("./app.js?v="+appAsset));
  assert.match(app,/serviceWorker\.register\('\.\/sw\.js\?v=20261212-expense-print-share-v1'\)/);
});


test("Supplier total repayment uses one action and allocates oldest opening and purchase dues first", () => {
  const allocatorSource = app.match(/function allocateSupplierRepaymentTargets\(targets,amount\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(allocatorSource, "supplier repayment allocation helper exists");
  const allocate = runInNewContext("(()=>{" + allocatorSource + ";return allocateSupplierRepaymentTargets})()");
  const targets = [
    { kind: "opening", remaining: 1800 },
    { kind: "bill", remaining: 1350 },
  ];
  const result = allocate(targets, 2000);
  assert.equal(result.unallocated, 0);
  assert.equal(JSON.stringify(result.allocations.map(item => [item.target.kind, item.amount])), JSON.stringify([["opening", 1800], ["bill", 200]]));
  assert.equal(targets[0].remaining, 0);
  assert.equal(targets[1].remaining, 1150);
  assert.match(app, /function supplierRepaymentTargetsAt\(supplier,asOf=today\(\)\)/);
  assert.match(app, /allocations:billAllocations/);
  assert.match(app, /data-creditor-total=/);
  assert.match(app, />Repay Total<\/button>/);
  const creditorRenderer = app.match(/function renderCreditorsPage\(\)\{[\s\S]*?\n\}\n\$\('creditorPageShow'\)/)?.[0] || "";
  assert.ok(creditorRenderer, "creditor page renderer exists");
  assert.doesNotMatch(creditorRenderer, /data-creditor="\$\{esc\(row\.name\)\}">Pay purchases/);
  assert.doesNotMatch(creditorRenderer, /data-opening-balance="creditor" data-opening-id=/);
});

test("Supplier purchase repayment allocations are respected, while legacy payments still use FIFO", () => {
  const applySource = app.match(/function applySupplierPaymentToBillRows\(rows,payment\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(applySource, "supplier bill allocation helper exists");
  const apply = runInNewContext("(()=>{" + applySource + ";return applySupplierPaymentToBillRows})()");
  const rows = [
    { bill: { id: "bill-1", date: "2026-12-01" }, paid: 0, remaining: 1350 },
    { bill: { id: "bill-2", date: "2026-12-02" }, paid: 0, remaining: 500 },
  ];
  apply(rows, { date: "2026-12-03", amount: 200, allocations: [{ billId: "bill-2", amount: 200 }] });
  assert.equal(rows[0].remaining, 1350);
  assert.equal(rows[1].remaining, 300);
  apply(rows, { date: "2026-12-04", amount: 100 });
  assert.equal(rows[0].remaining, 1250);
});

test("Creditor and Debtor date-range transactions expand details and distinguish transaction time from recorded time", () => {
  const timestampSource = app.match(/function accountHistoryTimestamp\(record\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(timestampSource, "account history timestamp formatter exists");
  const timestamp = runInNewContext("(()=>{" + timestampSource + ";return accountHistoryTimestamp})()");
  assert.equal(timestamp({}).short, "Time not recorded");
  assert.notEqual(timestamp({ recordedAt: "2026-12-10T08:30:00.000Z" }).short, "Time not recorded");
  assert.match(app, /function accountHistoryRowMarkup\(row\)/);
  assert.match(app, /history\.map\(accountHistoryRowMarkup\)\.join\(''\)/);
  assert.match(app, /accountHistoryPurchaseDetails\(bill\)/);
  assert.match(app, /accountHistoryExpenseDetails\(item\)/);
  assert.match(app, /accountHistoryIncomeDetails\(item\)/);
  assert.match(app, /recordedAt:new Date\(\)\.toISOString\(\)/);
  assert.match(app, /data-recorded-at=/);
  assert.match(html, /<summary><span>All Transactions<\/span><\/summary>/);
  assert.match(css, /\.creditor-history-disclosure/);
  assert.match(css, /\.creditor-history-detail/);
});


test("Money amount fields replace an existing zero on focus and restore zero when left empty", () => {
  assert.match(app, /function isMoneyAmountInput\(input\)/);
  assert.match(app, /input\.dataset\.zeroEntryDefault=input\.value/);
  assert.match(app, /input\.value=''/);
  assert.ok(app.includes("input.dataset.zeroEntryCleared!=='true'"));
  assert.match(app, /if\(input\.value\.trim\(\)===''\)input\.value=input\.dataset\.zeroEntryDefault\|\|'0'/);
  assert.match(app, /document\.addEventListener\('focusin'/);
  assert.match(app, /document\.addEventListener\('focusout'/);
  assert.match(app, /20261212-expense-print-share-v1/);
  assert.match(html, /app\.js\?v=20261212-expense-print-share-v1/);
  assert.match(worker, /dayquest-cache-v334-20261212-expense-print-share-v1/);
});


test("Expenses group by normalized name only while preserving newest-first expandable original transactions", () => {
  assert.match(app, /function expenseRecordedTime\(item\)/);
  const groupSource = app.match(/function expenseGroupKey\(item\)\{[^\n]*\}/)?.[0];
  assert.ok(groupSource, "expense grouping helper exists");
  const groupKey = runInNewContext("(() => {" + groupSource + "; return expenseGroupKey})()");
  const cashTea = { name: "Tea", paymentType: "Cash", category: "Beverages", costMembers: ["Rakib"] };
  const bankTea = { name: " tea ", paymentType: "Bank", category: "Other", costMembers: [] };
  const dueTea = { name: "TEA", paymentType: "Due", duePerson: "Anando Vandar", dueDirection: "i_owe" };
  assert.equal(groupKey(cashTea), groupKey(bankTea));
  assert.equal(groupKey(bankTea), groupKey(dueTea));
  assert.notEqual(groupKey(cashTea), groupKey({ name: "Smoke", paymentType: "Cash" }));
  assert.match(app, /function expenseEntryHTML\(x,actions\)/);
  assert.match(app, /rows\.sort\(\(a,b\)=>expenseRecordedOrder\(b\)-expenseRecordedOrder\(a\)/);
  assert.ok(app.includes('Last: ${fmt(latest.date)}'));
  assert.match(app, /rows\.map\(item=>expenseGroupedEntryHTML\(item,actions\)\)\.join\(''\)/);
  assert.match(app, /let filtered=db\.expenses\.filter/);
  assert.match(app, /expenseRecordedTime\(item\)/);
  assert.match(css, /\.expense-group-details/);
});



test("Repeated expense group details show date, time and amount without repeating the expense name", () => {
  assert.match(app, /function expenseGroupedEntryHTML\(x,actions\)/);
  assert.match(app, /rows\.map\(item=>expenseGroupedEntryHTML\(item,actions\)\)\.join\(''\)/);
  const grouped = app.slice(app.indexOf("function expenseGroupedEntryHTML"), app.indexOf("function expenseHTML"));
  assert.doesNotMatch(grouped, /<div class="item-title">/);
  assert.match(grouped, /fmt\(x\.date\)/);
  assert.match(grouped, /expenseRecordedTime\(x\)/);
  assert.match(grouped, /money\(x\.amount\)/);
  assert.match(css, /\.expense-group-entry-right/);
  assert.match(grouped, /expense-group-entry-right/);
  assert.match(grouped, /aria-label="Edit expense"/);
  assert.match(grouped, /aria-label="Delete expense"/);
  assert.doesNotMatch(grouped, />Edit</);
  assert.doesNotMatch(grouped, />Delete</);
});

test("Overview Recent Transactions and All Transactions page share one full chronological event timeline", () => {
  assert.match(html, /Recent Transactions[\s\S]*?data-go="recentTransactionsPage"[\s\S]*?id="recentExpenses"/);
  assert.match(html, /id="recentTransactionsPage" class="panel/);
  assert.match(html, /id="recentTransactionsAllList"/);
  assert.match(app, /function buildRecentTransactionRows\(\)[\s\S]*?db\.expenses[\s\S]*?db\.purchaseBills[\s\S]*?db\.incomes[\s\S]*?db\.supplierPayments[\s\S]*?db\.loans[\s\S]*?db\.moneyTransfers/);
  for (const label of ["Expense repayment", "Expense collection", "Sales memo", "Sales collection", "Income collection", "Supplier repayment", "Starting creditor repayment", "Starting debtor collection", "Loan collection", "Loan repayment", "Cash / Bank transfer"]) {
    assert.ok(app.includes("'" + label + "'") || app.includes('"' + label + '"'), "missing timeline event type: " + label);
  }
  assert.match(app, /function renderRecentTransactions\(\)[\s\S]*?recentTransactionsAllList/);
  assert.match(app, /recentTransactionsPage:'Recent Transactions'/);
  assert.match(css, /\.recent-transaction-card/);
});

test("Recent Transactions sorts by recorded time and safely labels legacy entries without timestamps", () => {
  const helper = app.match(/function recentTransactionSortTime\(event\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(helper, "transaction timestamp sorter exists");
  const sortTime = runInNewContext("(" + helper + ")", {});
  assert.ok(sortTime({date:"2026-12-10",recordedAt:"2026-12-10T08:30:00.000Z"}) > sortTime({date:"2026-12-10"}));
  assert.ok(sortTime({date:"2026-12-11"}) > sortTime({date:"2026-12-10",recordedAt:"2026-12-10T23:59:59.000Z"}));
  assert.match(app, /function recentTransactionTimeLabel\(event\)[\s\S]*?Time not recorded/);
  assert.match(app, /loan\.settlements\.push\(\{id:crypto\.randomUUID\(\),amount,date,method:paymentMethod,installmentId,recordedAt:new Date\(\)\.toISOString\(\)\}\)/);
  assert.match(app, /salesMemoInitialPayment:true,recordedAt/);
});

test("Recent Transactions includes a whole purchase bill once and keeps original expense rows ungrouped", () => {
  const recent = app.slice(app.indexOf("function buildRecentTransactionRows"), app.indexOf("function recentTransactionRowHTML"));
  assert.match(recent, /db\.purchaseBills\)\?db\.purchaseBills:\[\]\)\.forEach\(bill/);
  assert.match(recent, /'purchase:'\+bill\.id/);
  assert.match(recent, /db\.expenses\)\?db\.expenses:\[\]\)\.forEach\(item/);
  assert.match(recent, /'expense:'\+item\.id/);
  assert.match(app, /function renderRecentTransactions\(\)[\s\S]*?rows\.slice\(0,8\)/);
});

test("Recent Transactions asset versions remain aligned with the service worker cache", () => {
  const cssAsset = html.match(/style\.css\?v=([^"']+)/)?.[1];
  const appAsset = html.match(/app\.js\?v=([^"']+)/)?.[1];
  assert.equal(cssAsset, "20261212-expense-print-share-v1");
  assert.equal(appAsset, "20261212-expense-print-share-v1");
  assert.ok(worker.includes("./style.css?v=" + cssAsset));
  assert.ok(worker.includes("./app.js?v=" + appAsset));
  assert.match(app, /serviceWorker\.register\('\.\/sw\.js\?v=20261212-expense-print-share-v1'\)/);
});

test("Purchase Bazar List toggle hides the open product checklist without clearing its selection", () => {
  const handler = app.match(/\$\('purchaseBazarDropdownToggle'\)\.addEventListener\('click',\(\)=>\{[\s\S]*?\n\}\);/)?.[0];
  assert.ok(handler, "Purchase Bazar List toggle handler exists");
  const closeBranch = handler.match(/if\(picker&&!picker\.hidden\)\{[\s\S]*?\n \}/)?.[0];
  assert.ok(closeBranch, "open product checklist has a dedicated close branch");
  assert.match(closeBranch, /picker\.hidden=true/);
  assert.match(closeBranch, /setPurchaseBazarDropdownOpen\(false\)/);
  assert.match(closeBranch, /return/);
  assert.doesNotMatch(closeBranch, /purchaseBazarList.*\.value\s*=|dataset\.loadedListId\s*=/);
  assert.match(handler, /if\(opening\)refreshPurchaseBazarListChoices\(\)/);
  assert.match(app, /if\(selected===previous\)\{if\(selected\)renderPurchaseBazarPicker\(selected\);return\}/);
  assert.match(app, /function renderPurchaseBazarPicker\(listId,show=true\)/);
});


test("Purchase Bazar List shows uncompleted products first and completed products in a separate lower group", () => {
  const rendererStart = app.indexOf("function renderPurchaseBazarPicker(listId,show=true){");
  const rendererEnd = app.indexOf("\nfunction loadPurchaseLinesFromBazarList", rendererStart);
  const renderer = rendererStart >= 0 && rendererEnd > rendererStart ? app.slice(rendererStart, rendererEnd) : "";
  assert.ok(renderer, "Bazar List purchase picker renderer exists");
  assert.match(renderer, /const pendingItems=items\.filter/);
  assert.match(renderer, /const completedItems=items\.filter/);
  assert.match(renderer, /Uncompleted Products/);
  assert.match(renderer, /Completed Products/);
  assert.match(renderer, /pendingItems\.length/);
  assert.match(renderer, /completedItems\.length/);
  assert.match(renderer, /bazarListGrandTotal\(list\)/);
  assert.match(css, /\.bazar-purchase-group-title/);
});


test("Expense reports support single and selected multiple expenses with family title and bottom count/total summary",()=>{
 assert.ok(html.includes('id="expenseSelectModeBtn"'));
 assert.ok(html.includes('id="expenseSelectionToolbar"'));
 assert.ok(html.includes('id="expenseSelectionShare"')&&html.includes('id="expenseSelectionPrint"'));
 assert.ok(app.includes('function expenseReportDocument(items)'));
 assert.ok(app.includes('Total Expenses: ${items.length}'));
 assert.ok(app.includes('Grand Total: <strong>${money(total)}</strong>'));
 assert.ok(app.includes('function printExpenseRecords(items)'));
 assert.ok(app.includes('async function shareExpenseRecords(items)'));
 assert.ok(app.includes('data-expense-share='));
 assert.ok(app.includes('data-expense-print='));
 assert.ok(app.includes('data-expense-select='));
 assert.ok(css.includes('.expense-selection-toolbar'));
 assert.ok(worker.includes('dayquest-cache-v334-20261212-expense-print-share-v1'));
});ort test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext, Script } from "node:vm";
import { isTrustedWebPushEndpoint } from "../supabase/functions/_shared/push-endpoint.mjs";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const [app, html, css, worker, saveFunction, sendFunction] = await Promise.all([
  read("../app.js"),
  read("../index.html"),
  read("../style.css"),
  read("../sw.js"),
  read("../supabase/functions/save-notification-subscription/index.ts"),
  read("../supabase/functions/send-loan-reminders/index.ts"),
]);

test("main application JavaScript parses", () => {
  assert.doesNotThrow(() => new Script(app, { filename: "app.js" }));
});

test("HTML has no duplicate IDs", () => {
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
  assert.equal(ids.length, new Set(ids).size);
});

test("all sidebar pages and report sections resolve", () => {
  const tags = [...html.matchAll(/<(?:section|div)\b[^>]*>/gi)].map((match) => match[0]);
  const panelIds = new Set(tags.filter((tag) => /\bclass=["'][^"']*\bpanel\b/.test(tag))
    .map((tag) => tag.match(/\bid=["']([^"']+)["']/)?.[1]).filter(Boolean));
  const tabTargets = [...html.matchAll(/data-tab=["']([^"']+)["']/g)].map((match) => match[1]);
  for (const target of tabTargets) assert.ok(panelIds.has(target), "missing page panel: " + target);
  const paneTargets = new Set([...html.matchAll(/data-report-pane=["']([^"']+)["']/g)].map((match) => match[1]));
  const reportTargets = [...html.matchAll(/data-report-go=["']([^"']+)["']/g)].map((match) => match[1]);
  for (const target of reportTargets) {
    if (target !== "all") assert.ok(paneTargets.has(target), "missing report pane: " + target);
  }
});

test("all seven sidebar groups start collapsed", () => {
  const contents = [...html.matchAll(/<div\b[^>]*class=["'][^"']*side-menu-section-items[^"']*["'][^>]*>/g)].map((match) => match[0]);
  assert.equal(contents.length, 7);
  assert.ok(contents.every((tag) => /\bhidden(?:=|\s|>)/.test(tag)));
});

test("Starting creditor and debtor balances refresh to the settlement date and calculate remaining amounts by As Of date", () => {
  const helper = app.match(/function openingBalanceRemainingAt\(item,asOfDate=today\(\)\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(helper, "shared opening-balance remaining helper exists");
  const remaining = runInNewContext("(" + helper + ")", { today: () => "2026-12-09" });
  const account = {
    amount: 100,
    settlements: [
      { amount: 20, date: "2026-12-02" },
      { amount: 10, date: "2026-12-10" },
      { amount: 5, date: "" },
    ],
  };
  assert.equal(remaining(account, "2026-12-09"), 75);
  assert.equal(remaining(account, "2026-12-10"), 65);
  assert.match(app, /function renderCreditorsPage\([\s\S]*?remainingOpening=item=>openingBalanceRemainingAt\(item,asOf\)/);
  assert.match(app, /function renderDebtorsPage\([\s\S]*?remainingOpening=item=>openingBalanceRemainingAt\(item,asOf\)/);
  assert.ok(app.includes("if(kind==='creditor'&&accountSettlementReturn?.page==='creditors'&&$('creditorPageToDate'))$('creditorPageToDate').value=date;"));
  assert.ok(app.includes("if(kind==='debtor'&&accountSettlementReturn?.page==='debitors'&&$('debtorPageToDate'))$('debtorPageToDate').value=date;"));
  assert.match(app, /function openAccountReportPage\([\s\S]*?setTab\(destination/);
});
test("creditor report renderer safely handles optional legacy DOM nodes", () => {
  assert.ok(app.includes("const creditorTotalNode=$('iOweTotal');if(creditorTotalNode)"));
  assert.ok(app.includes("const creditorDateNode=$('creditorAsOfLabel');if(creditorDateNode)"));
  assert.ok(app.includes("latestCreditorOutstandingTotal=supplierTotal+expenseOweTotal+openingCreditorTotal"));
  assert.ok(app.includes("money(latestCreditorOutstandingTotal)} outstanding"));
});

test("Outstanding is removed as a menu page while account settlement stays available from ledgers", () => {
  const navStart = html.indexOf('<nav id="sideNav"');
  const navEnd = html.indexOf('</nav>', navStart);
  const nav = navStart >= 0 && navEnd >= navStart ? html.slice(navStart, navEnd) : "";
  assert.equal(nav.includes('Outstanding'), false);
  assert.ok(nav.includes('data-tab="creditors"'));
  assert.ok(nav.includes('data-tab="debitors"'));
  const pageStart = html.indexOf('<section id="accountDueSettlement"');
  const pageEnd = html.indexOf('</section>', pageStart);
  const page = pageStart >= 0 && pageEnd >= pageStart ? html.slice(pageStart, pageEnd) : "";
  assert.ok(page.includes('id="expenseDueActionForm"'));
  assert.ok(page.includes('id="expenseDueCashAmount"'));
  assert.ok(page.includes('id="expenseDueBankAmount"'));
  assert.ok(page.includes('id="expenseDueActionDate"'));
  assert.equal(page.includes('id="expenseDueList"'), false);
  assert.match(app, /function prepareCreditorRepaymentPage\([\s\S]*?setTab\('accountDueSettlement'\)/);
  assert.match(app, /function openExpenseDueAction\([\s\S]*?setTab\('accountDueSettlement'\)/);
  assert.match(app, /function goBackToPreviousPage\([\s\S]*?accountDueSettlement/);
  assert.ok(app.includes("openAccountReportPage(kind==='creditor'?'creditors':'debitors'"));
  assert.equal(app.includes('renderExpenseDueList'), false);
  assert.ok(css.includes('#accountDueSettlement .outstanding-payment-grid'));
  assert.equal(css.includes('#payExpenseDue'), false);
});
test("visible search, filter, and settings fields have accessible names", () => {
  for (const id of ["expenseSearch", "expenseFilter", "newSettingSupplier", "newProductCatalogName", "newProductCatalogBangla", "newSettingProductType", "newSettingUnit"]) {
    const tag = html.split("\n").find((line) => line.includes('id="' + id + '"')) ?? "";
    assert.match(tag, /aria-label=/, "missing accessible label for " + id);
  }
});

test("push endpoint allowlist accepts known browser providers only", () => {
  for (const endpoint of [
    "https://fcm.googleapis.com/fcm/send/example-token",
    "https://updates.push.services.mozilla.com/wpush/v2/example-token",
    "https://web.push.apple.com/example-token",
  ]) assert.equal(isTrustedWebPushEndpoint(endpoint), true, endpoint);
  for (const endpoint of [
    "http://fcm.googleapis.com/fcm/send/example-token",
    "https://fcm.googleapis.com.evil.example/send/token",
    "https://user@fcm.googleapis.com/fcm/send/token",
    "https://fcm.googleapis.com:8443/fcm/send/token",
    "https://127.0.0.1/internal",
    "https://localhost/push",
    "https://fcm.googleapis.com",
  ]) assert.equal(isTrustedWebPushEndpoint(endpoint), false, endpoint);
});

test("both push Edge Functions validate subscriptions before storing or sending", () => {
  assert.ok(saveFunction.includes("isTrustedWebPushEndpoint(endpoint)"));
  assert.ok(sendFunction.includes("isTrustedWebPushEndpoint(device.endpoint)"));
  assert.ok(sendFunction.includes("device.subscription?.endpoint"));
});

test("CSS braces are balanced", () => {
  assert.equal((css.match(/\{/g) ?? []).length, (css.match(/\}/g) ?? []).length);
});

test("Budget create, delete, and add-product buttons have click handlers", () => {
  for (const [id, handler] of [
    ["newBudgetBtn", "createBudget"],
    ["budgetDeleteBtn", "deleteCurrentBudget"],
    ["addBudgetRowBtn", "addBudgetRow"],
  ]) {
    assert.match(app, new RegExp("\\$\\('" + id + "'\\)\\.addEventListener\\('click',\\s*" + handler + "\\)"));
    assert.equal([...html.matchAll(new RegExp('id="' + id + '"', "g"))].length, 1);
  }
});

test("Budget action buttons use compact font and spacing", () => {
  assert.match(css, /#budget button[\s\S]*?font-size:\s*11\.5px/);
  assert.match(css, /#otherBudget \.budget-toolbar button[\s\S]*?font-size:\s*11px/);
});

test("Share Budget panel stays hidden until its own navigation tab is active", () => {
  assert.match(css, /\.budget-share-page\s*\{\s*display:\s*none;/);
  assert.match(css, /\.budget-share-page\.active\s*\{\s*display:\s*grid/);
});

test("PWA cache uses the current CSS and JavaScript asset versions", () => {
  const cssAsset = html.match(/style\.css\?v=([^"']+)/)?.[1];
  const appAsset = html.match(/app\.js\?v=([^"']+)/)?.[1];
  assert.ok(cssAsset && worker.includes("./style.css?v=" + cssAsset));
  assert.ok(appAsset && worker.includes("./app.js?v=" + appAsset));
  assert.match(app, /serviceWorker\.register\('\.\/sw\.js\?v=20261212-expense-print-share-v1'\)/);
});

test("shared Budget context is saved per account and revalidated on refresh", () => {
  assert.match(app, /dayquest_budget_share_context_v1:/);
  assert.match(app, /function primeBudgetShareContext\(\)/);
  assert.match(app, /function restoreBudgetShareContextFromList\(items\)/);
  assert.match(app, /restoreBudgetShareContextFromList\(data\)/);
  assert.match(app, /This shared Budget is view only/);
});

test("Budget summary, view, and statement use the same actual-spend calculation", () => {
  assert.match(app, /function budgetActualTotal\(plan\)/);
  assert.equal((app.match(/actual=budgetActualTotal\(plan\)/g) ?? []).length, 2);
  assert.match(app, /function renderBudgetView\(\)[\s\S]*?actual=budgetActualTotal\(plan\)/);
  assert.match(app, /function budgetStatementHtml\(plan\)[\s\S]*?actual=budgetActualTotal\(plan\)/);
});

test("revoking or deleting shared Budgets cleans up the parent share record", () => {
  assert.match(app, /p_shared_budget_id:sharedId,p_member_id:null/);
  assert.match(app, /p_shared_budget_id:item\.shared_budget_id,p_member_id:null/);
});

test("recipient cached shared Budgets are removed after access disappears", () => {
  assert.match(app, /function syncKnownSharedBudgetCopies\(items\)/);
  assert.match(app, /dayquest_shared_budget_keys_v1:/);
  assert.match(app, /syncKnownSharedBudgetCopies\(data\)/);
  assert.match(app, /delete db\.budgetPlans\[saved\.budget_key\]/);
});

test("Budget landing page has Recent Budgets and a separate Create Budget page", () => {
  assert.match(html, /id="recentBudgetList"/);
  assert.match(html, /id="budgetCreatePage" class="panel budget-create-page"/);
  assert.match(html, /id="newBudgetBtn"[^>]*>＋ Create</);
  assert.match(app, /function openBudgetPlan\(key\)/);
  assert.match(app, /if\(t==='budgetCreatePage'\)renderBudgetCreatePage\(\)/);
});
test("Create Budget has compact date rows and editable Name Q R T columns", () => {
  for (const id of ["budgetName","budgetHeaderFrom","budgetHeaderTo","budgetHeaderSaveBtn","budgetLoadFromDate","budgetLoadToDate","budgetLoadShowBtn","budgetLoadDeleteBtn","budgetList","addBudgetRowBtn"]) assert.ok(html.includes('id="' + id + '"'));
  assert.ok(app.includes('class="budget-entry-head" role="row"'));
  assert.ok(app.includes('class="budget-entry-table" role="table"'));
  assert.ok(app.includes('class="budget-edit-row" role="row"'));
  for (const field of ["product","quantity","rate","total"]) assert.ok(app.includes('data-field="' + field + '"'));
  assert.match(app,/function updateBudgetRowFromInput\(event\)/);
});
test("Entering Total recalculates Rate or Quantity", () => {
  assert.ok(app.includes("if(field==='total')"));
  assert.ok(app.includes("row.rate=Number((total/quantity).toFixed(4))"));
  assert.ok(app.includes("row.quantity=Number((total/rate).toFixed(4))"));
});
test("Show finds historical purchases and loads them into editable Planned Products without editing original bills", () => {
  const show = app.slice(app.indexOf("async function showPurchasedProductsInBudget"), app.indexOf("async function deleteCurrentBudget"));
  assert.match(show,/renderBudgetPurchaseResults\(normalizedFrom,normalizedTo\)/);
  assert.match(show,/await importBudgetPurchasesToPlan\(\{fromShow:true,planKey:activeBudgetKey\}\)/);
  assert.doesNotMatch(show,/db\.purchaseBills\s*=/);
  assert.ok(html.includes('id="budgetPurchaseResults"'));
  assert.match(html,/budget-purchase-results/);
  const importer=app.slice(app.indexOf("async function importBudgetPurchasesToPlan"),app.indexOf("async function deleteCurrentBudget"));
  assert.match(importer,/plan\.rows\.push\(/);
  assert.match(importer,/sourcePurchaseKeys:/);
  assert.match(importer,/syncActiveSharedBudget\(\)/);
});
test("Budget planned rows have a selectable unit and unit-compatible actual matching", () => {
  assert.ok(app.includes('data-field="unit"'));
  assert.match(app,/function budgetRowMatchKey\(row\)[\s\S]*?row\.unit/);
  assert.match(app,/function budgetSpecsCompatible\(left,right\)/);
  assert.match(app,/unitConversionRatio\(row\.unit\|\|'pcs',group\.unit\|\|'pcs'\)/);
  assert.ok(app.includes("latestPurchaseRateForProduct(product,unit)"));
});
test("Product autosave persists row edits without saving uncommitted Budget header dates", () => {
  assert.match(app,/function persistBudgetEditorState\(syncShared=false\)/);
  assert.match(app,/localStorage\.setItem\('dayquest_v1',JSON\.stringify\(db\)\)/);
  assert.match(app,/queueCloudSave\(\)/);
  assert.ok(app.includes("options.productsOnly?plan.from"));
  assert.ok(app.includes("if(!options.productsOnly){plan.name=name;plan.from=from;plan.to=to}"));
  assert.doesNotMatch(app,/saveBudget\(\{silent:true,productsOnly:true\}\)/);
});
test("Invalid Budget rows show inline validation instead of silently appearing saved", () => {
  assert.ok(html.includes('id="budgetEditorStatus"'));
  assert.match(app,/function updateBudgetEditorValidation\(\)/);
  assert.match(app,/Enter a quantity greater than 0\./);
});
test("Older Budgets can be opened from All Budgets", () => {
  assert.ok(html.includes('id="budgetShowAllBtn"'));
  assert.ok(app.includes("showAllBudgetEntries?entries:entries.slice(0,8)"));
  assert.match(app,/allButton\.hidden=entries\.length===0/);
});
test("Budget deletion uses the branded confirmation dialog", () => {
  assert.match(app,/window\.dayQuestConfirm\('Delete Budget/);
  assert.doesNotMatch(app,/if\(!confirm\('Delete/);
});
test("Product Budget editor uses its Budget Hub title and Back navigation", () => {
  assert.ok(app.includes("budgetCreatePage:'Product Budget'"));
  assert.ok(app.includes("budgetSharePage:'Product Budget'"));
  assert.ok(app.includes("icons/budget.svg?v=20261126-budget-icon"));
  assert.ok(app.includes("const activeMenuTab=budgetChildPages.includes(t)?'budget':t"));
});

test("New Budget purchase filters remain blank until save, then default to the prior dates in the budget month", () => {
  const createPage = app.slice(app.indexOf("function renderBudgetCreatePage(savedPlanKey"), app.indexOf("function openBudgetProductRowFocus()"));
  assert.match(createPage, /if\(plan\)\{/);
  assert.match(createPage, /budgetPurchaseDefaultRange\(range\.from\)/);
  assert.match(createPage, /defaults\.from/);
  assert.match(createPage, /defaults\.to/);
  assert.match(app,/function budgetPurchaseDefaultRange\(startDate\)/);
  assert.match(app,/purchaseDefaults=budgetPurchaseDefaultRange\(from\)/);
});

test("Saving a new Budget keeps its selected key and refreshes Recent Budgets and the product table", () => {
  assert.match(app,/function currentBudgetPlan\(\)[\s\S]*?candidates=\[activeBudgetKey,select\?\.value\][\s\S]*?candidate\.startsWith\('budget:'\)/);
  assert.match(app,/let savedKey=activeBudgetKey/);
  assert.match(app,/renderBudget\(\);activeBudgetKey=savedKey/);
  assert.match(app,/renderBudgetCreatePage\(savedKey\);[\s\S]*?const reopenedPlan=db\.budgetPlans\?\.\[savedKey\]/);
  assert.match(app,/Budget is now in Recent Budgets/);
});
test("Budget editor actions are reachable after saving and have explicit handlers", () => {
  for (const [id,handler] of [
    ["budgetHeaderSaveBtn","saveBudgetHeader"],
    ["budgetLoadShowBtn","showPurchasedProductsInBudget"],
    ["budgetLoadDeleteBtn","deleteCurrentBudget"],
    ["addBudgetRowBtn","addBudgetRow"],
  ]) assert.match(app,new RegExp("\\$\\('" + id + "'\\)\\.addEventListener\\('click',\\s*" + handler + "\\)"));
  assert.ok(html.includes('id="budgetBackRecentBtn"'));
  assert.ok(app.includes("budgetBackRecentBtn"));
  assert.ok(app.includes('id="budgetList"')===false || html.includes('id="budgetList"'));
});

test("Historical purchases can be imported explicitly into Planned Products without changing actual purchase records", () => {
  assert.match(app,/function collectBudgetPurchaseRows\(from,to\)/);
  assert.match(app,/function budgetPurchaseImportPreview\(rows,plan\)/);
  const importer = app.slice(app.indexOf("async function importBudgetPurchasesToPlan"), app.indexOf("function budgetRowError"));
  assert.match(importer,/date:targetDate/);
  assert.match(importer,/sourcePurchaseKeys:/);
  assert.match(importer,/sourcePurchaseRange:/);
  assert.match(importer,/plan\.rows\.push\(/);
  assert.match(importer,/localSaveOnly\(\)/);
  assert.match(importer,/await syncActiveSharedBudget\(\)/);
  assert.match(app,/id="budgetImportPurchasesBtn"/);
  assert.match(app,/importButton\.addEventListener\('click',importBudgetPurchasesToPlan\)/);
  const show = app.slice(app.indexOf("function showPurchasedProductsInBudget"), app.indexOf("async function deleteCurrentBudget"));
  assert.match(show,/await importBudgetPurchasesToPlan\(\{fromShow:true,planKey:activeBudgetKey\}\)/);
});
test("Budget import prevents duplicate purchase rows and protects manually planned products", () => {
  const preview = app.slice(app.indexOf("function budgetPurchaseImportPreview"), app.indexOf("function renderBudgetPurchaseResults"));
  assert.match(preview,/sourcePurchaseKeys/);
  assert.match(preview,/importedKeys\.has/);
  assert.match(preview,/manualKeys/);
  assert.match(preview,/alreadyPlanned/);
  assert.match(app,/existingImportedRow/);
  assert.match(app,/sourcePurchaseDates:/);
});
test("Historical Budget import controls are responsive and assets are cache-version aligned", () => {
  assert.match(css,/#budgetCreatePage \.budget-purchase-import-actions/);
  assert.match(css,/#budgetCreatePage \.budget-import-purchases/);
  const cssAsset=html.match(/style\.css\?v=([^"']+)/)?.[1];
  const appAsset=html.match(/app\.js\?v=([^"']+)/)?.[1];
  assert.ok(cssAsset&&worker.includes("./style.css?v="+cssAsset));
  assert.ok(appAsset&&worker.includes("./app.js?v="+appAsset));
  assert.match(app,/serviceWorker\.register\('\.\/sw\.js\?v=20261212-expense-print-share-v1'\)/);
});

test("Filled Budget purchase date labels hide only the caption, never the date-entry control", () => {
  assert.match(css,/#budgetCreatePage \.budget-filter-date\.is-filled>span:not\(\.dq-date-wrap\)\{display:none!important\}/);
  assert.match(css,/#budgetCreatePage \.budget-filter-date>\.dq-date-wrap\{[\s\S]*?left:auto!important[\s\S]*?transform:none!important/);
});
test("Saved Budgets keep the previous-purchase filter available and normalize its values", () => {
  assert.match(app,/function budgetPurchaseDefaultRange\(startDate\)/);
  assert.match(app,/const purchaseDefaults=budgetPurchaseDefaultRange\(from\)/);
  assert.match(app,/syncDQDateDisplay\(\$\('budgetLoadFromDate'\)\)/);
  assert.match(app,/function showPurchasedProductsInBudget\(\)[\s\S]*?normalizeBudgetPurchaseDate\(from\)[\s\S]*?renderBudgetPurchaseResults\(normalizedFrom,normalizedTo\)/);
  const editor=app.slice(app.indexOf("function renderBudgetCreatePage"),app.indexOf("function openBudgetProductRowFocus"));
  assert.doesNotMatch(editor,/budgetPurchaseResults'\)\.hidden=true/);
});
test("Share and Details are enabled for a saved Budget before products are added", () => {
  assert.match(app,/\$\('budgetShareBtn'\)\.disabled=!plan\|\|readOnly\|\|shared/);
  assert.match(app,/\$\('budgetViewBtn'\)\.disabled=!plan;/);
  assert.match(app,/if\(\$\('budgetShareBtn'\)\)\$\('budgetShareBtn'\)\.disabled=!plan\|\|shared/);
  assert.match(app,/if\(\$\('budgetViewBtn'\)\)\$\('budgetViewBtn'\)\.disabled=!plan/);
});
test("A saved Budget editor displays a saved-state hint and counts only named products", () => {
  assert.match(app,/Product rows are editable\. Changes save as you type\./);
  assert.ok(app.includes("filter(row=>String(row.querySelector('[data-field=\"product\"]')?.value||'').trim())"));
});

test("Budget selection recovers a saved plan from the visible name and date range", () => {
  assert.match(app,/function budgetPlanMatchingCurrentHeader\(entries=budgetPlanEntries\(\)\)/);
  assert.match(app,/budgetPlanMatchingCurrentHeader\(entries\)\?\.\[0\]/);
  assert.match(app,/budgetPlanMatchingCurrentHeader\(entries\)\?\.\[0\]\|\|''/);
});

test("Budget purchase date controls do not receive conflicting full-width styles", () => {
  assert.match(css,/#budgetCreatePage \.budget-filter-date>input\{/);
  assert.match(css,/#budgetCreatePage \.budget-filter-date>\.dq-date-wrap>input\.dq-date-entry\{[\s\S]*?width:auto!important/);
  assert.match(css,/#budgetCreatePage \.budget-filter-date>\.dq-date-wrap>input\.dq-native-date-control\{[\s\S]*?position:absolute!important[\s\S]*?width:42px!important/);
  assert.doesNotMatch(css,/#budgetCreatePage \.budget-filter-date input\{/);
});
test("Budget start date automatically updates the previous-purchase range while keeping it editable", () => {
  assert.match(app,/function updateBudgetPurchaseRangeFromStartDate\(\)/);
  assert.match(app,/\$\('budgetHeaderFrom'\)\.addEventListener\('change',updateBudgetPurchaseRangeFromStartDate\)/);
  assert.match(app,/function budgetPurchaseDefaultRange\(startDate\)[\s\S]*?end\.setDate\(end\.getDate\(\)-1\)/);
  assert.match(app,/const initialPurchaseRange=budgetPurchaseDefaultRange\(\$\('budgetHeaderFrom'\)\.value\)/);
  assert.match(app,/\$\('budgetLoadFromDate'\)\.value=range\.from/);
  assert.match(app,/\$\('budgetLoadToDate'\)\.value=range\.to/);
});

test("Budget purchase filter calculates the correct prior-purchase range from ISO dates", () => {
  const source=app.match(/function budgetPurchaseDefaultRange\(startDate\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(source,"Budget range helper exists");
  const calculate=runInNewContext("(" + source + ")",{
    dateObj:value=>new Date(value+"T12:00:00"),
    today:()=>"2026-11-26",
  });
  assert.deepEqual({...calculate("2026-11-27")},{from:"2026-11-01",to:"2026-11-26"});
  assert.deepEqual({...calculate("2026-12-01")},{from:"2026-11-01",to:"2026-11-30"});
});
test("Budget custom date wrapper does not inherit caption positioning or offset", () => {
  assert.match(css,/#budgetCreatePage \.budget-filter-date>span:not\(\.dq-date-wrap\)/);
  assert.match(css,/#budgetCreatePage \.budget-filter-date>\.dq-date-wrap\{[\s\S]*?left:auto!important[\s\S]*?transform:none!important/);
  assert.match(css,/#budgetCreatePage \.budget-filter-date>\.dq-date-wrap>input\.dq-date-entry/);
});
test("Purchase form has a responsive mobile layout with touch-sized controls", () => {
  assert.match(css,/@media\(max-width:560px\)\{[\s\S]*?\.purchase-form\{[\s\S]*?\.purchase-lines-footer\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css,/\.purchase-line input,\.purchase-line select\{[\s\S]*?min-height:44px[\s\S]*?font-size:16px!important/);
  assert.match(css,/\.purchase-payment-grid input\{[\s\S]*?min-height:44px[\s\S]*?font-size:16px!important/);
  assert.match(html,/id="addPurchaseLine"[^>]*>＋ Add line</);
  for(const id of ["purchaseSupplier","purchaseBillNo","purchaseDate","purchaseAmountMode","purchaseDiscount","purchaseTransitCost","purchaseCashPaid","purchaseBankPaid","purchaseBillSubmit"])assert.ok(html.includes('id="'+id+'"'));
});

test("Show normalizes legacy purchase dates and loads matches into editable Planned Products", () => {
  assert.match(app,/function normalizeBudgetPurchaseDate\(value\)/);
  assert.match(app,/const date=normalizeBudgetPurchaseDate\(bill\?\.date\)/);
  assert.match(app,/Array\.isArray\(bill\.lines\)\?bill\.lines:\[\]/);
  const show=app.slice(app.indexOf("async function showPurchasedProductsInBudget"),app.indexOf("async function deleteCurrentBudget"));
  assert.match(show,/renderBudgetPurchaseResults\(normalizedFrom,normalizedTo\)/);
  assert.match(show,/await importBudgetPurchasesToPlan\(\{fromShow:true,planKey:activeBudgetKey\}\)/);
  assert.doesNotMatch(show,/alert\('No purchase products found/);
  const importer=app.slice(app.indexOf("async function importBudgetPurchasesToPlan"),app.indexOf("function budgetRowError"));
  assert.match(importer,/plan\.rows\.push\(/);
  assert.match(importer,/sourcePurchaseKeys:/);
  assert.match(importer,/Original purchase records and actual spending were not changed/);
});
test("Saved Budget always persists at least one editable blank product row", () => {
  const editor=app.slice(app.indexOf("function renderBudgetCreatePage"),app.indexOf("function openBudgetProductRowFocus"));
  assert.match(editor,/if\(!Array\.isArray\(plan\.rows\)\)plan\.rows=\[\]/);
  assert.match(editor,/if\(!plan\.rows\.length\)\{\s*plan\.rows=\[blankBudgetRow\(plan\.from\|\|today\(\)\)\]/);
  assert.match(editor,/if\(!readOnly\)\{try\{localStorage\.setItem\(/);
  assert.match(editor,/const rows=plan\.rows/);
  assert.match(app,/function saveBudgetHeader\(\)[\s\S]*?rows:\[blankBudgetRow\(from\)\]/);
});
test("Historical purchase date normalizer accepts ISO, display dates and legacy timestamps", () => {
  const parseSource=app.match(/function parseDQTypedDate\(raw\)\{[\s\S]*?\n\}/)?.[0];
  const normalizeSource=app.match(/function normalizeBudgetPurchaseDate\(value\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(parseSource&&normalizeSource);
  const normalize=runInNewContext("(()=>{"+parseSource+";"+normalizeSource+";return normalizeBudgetPurchaseDate})()");
  assert.equal(normalize("2026-11-26"),"2026-11-26");
  assert.equal(normalize("2026-11-26T00:00:00.000Z"),"2026-11-26");
  assert.equal(normalize("26-Nov-2026"),"2026-11-26");
  assert.equal(normalize("26/11/2026"),"2026-11-26");
});

test("Budget registry and current selection recover a saved plan even if its rows array is missing", () => {
  assert.match(app,/function budgetPlanEntries\(\)\{return Object\.entries\(db\.budgetPlans\|\|\{\}\)\.filter\(\(\[key,plan\]\)=>key\.startsWith\('budget:'\)&&plan&&typeof plan==='object'&&!Array\.isArray\(plan\)\)\}/);
  assert.match(app,/const plan=db\.budgetPlans\[key\];if\(!Array\.isArray\(plan\.rows\)\)plan\.rows=\[\]/);
});
test("Saving a Budget opens its exact key and persists an editable starter row", () => {
  assert.match(app,/function renderBudgetCreatePage\(savedPlanKey=''\)/);
  assert.match(app,/renderBudgetCreatePage\(savedKey\)/);
  assert.match(app,/const reopenedPlan=db\.budgetPlans\?\.\[savedKey\]/);
  assert.match(app,/plan\.rows=\[blankBudgetRow\(plan\.from\|\|today\(\)\)\]/);
  assert.match(app,/localStorage\.setItem\('dayquest_v1',JSON\.stringify\(db\)\)/);
  assert.match(app,/const rows=plan\.rows/);
});
test("Add Product restores a blank row when a saved Budget row list is empty", () => {
  const add=app.slice(app.indexOf("async function addBudgetRow"),app.indexOf("function updateBudgetRowFromInput"));
  assert.match(add,/budgetPlanForEditor\(key\)/);
  assert.match(add,/plan\.rows\.push\(blankBudgetRow/);
  assert.match(add,/persistBudgetEditorState\(true\)/);
  assert.doesNotMatch(add,/localSaveOnly\(\)|renderBudget\(\)/);
});
test("Show and import refresh the same exact selected Budget product table", () => {
  assert.match(app,/await importBudgetPurchasesToPlan\(\{fromShow:true,planKey:activeBudgetKey\}\)/);
  assert.match(app,/options\.planKey&&db\.budgetPlans\?\.\[options\.planKey\]/);
  assert.match(app,/renderBudgetCreatePage\(activeBudgetKey\);renderBudgetPurchaseResults\(from,to\)/);
});

test("Recent Budgets has separate Delete actions and hides them for recipient copies", () => {
  assert.match(app,/function canDeleteRecentBudget\(key\)/);
  assert.match(app,/function isRecipientBudgetCopy\(key\)/);
  assert.match(app,/data-budget-delete=/);
  assert.match(app,/\[data-budget-delete\]/);
  assert.match(app,/deleteBudgetByKey\(button\.dataset\.budgetDelete\)/);
  assert.match(app,/async function deleteBudgetByKey\(key\)/);
  assert.match(app,/dayquest_remove_budget_access/);
  assert.match(css,/#otherBudget \.budget-recent-item/);
});
test("Adding and editing Budget rows uses the active key and saves without a full app rerender", () => {
  assert.match(app,/function budgetPlanForEditor\(key=activeBudgetKey\)/);
  assert.match(app,/function persistBudgetEditorState\(syncShared=false\)/);
  const add=app.slice(app.indexOf("async function addBudgetRow"),app.indexOf("function updateBudgetRowFromInput"));
  assert.match(add,/budgetPlanForEditor\(key\)/);
  assert.match(add,/renderBudgetCreatePage\(key\)/);
  assert.doesNotMatch(add,/localSaveOnly\(\)|renderBudget\(\)/);
  const handlers=app.slice(app.indexOf("\$\('budgetList'\)\.addEventListener\('change'"),app.indexOf("\$\('purchaseDate'\)\.addEventListener"));
  assert.match(handlers,/persistBudgetEditorState\(false\)/);
  assert.match(handlers,/persistBudgetEditorState\(true\)/);
  assert.doesNotMatch(handlers,/saveBudget\(\{silent:true,productsOnly:true\}\)/);
});
test("Budget row inputs are saved as users type and retain edit permission state", () => {
  assert.match(app,/const plan=budgetPlanForEditor\(activeBudgetKey\);if\(!plan\|\|budgetPlanIsReadOnly\(activeBudgetKey\)\)return/);
  assert.match(app,/function budgetPlanIsReadOnly\(key\)/);
  assert.match(app,/queueCloudSave\(\)/);
  assert.match(css,/#budgetCreatePage \.budget-edit-row/);
});

test("Shared Budget Edit permission survives reload and keeps row editing enabled", () => {
  assert.match(app,/permission:activeSharedBudgetContext\.is_owner\?'owner':\(activeSharedBudgetContext\.permission==='edit'\?'edit':'view'\)/);
  assert.match(app,/permission:saved\.is_owner\?'owner':\(saved\.permission==='edit'\?'edit':'view'\)/);
  assert.match(app,/function budgetPlanIsReadOnly\(key\)/);
  assert.match(app,/permission!=='edit'/);
});

test("Budget Hub and all child pages show the Budget icon with the correct page title", () => {
  assert.match(app,/const budgetPages=new Set\(\['budget','otherBudget','budgetCreatePage','budgetViewPage','budgetSharePage','otherBudgetHub','generalBudgetPage','bazar','bazarCreatePage','bazarShoppingPage','bazarCheckoutPage'\]\)/);
  assert.match(app,/pageIcon\.src=isBudgetPage\?'icons\/budget\.svg\?v=20261126-budget-icon'/);
  assert.match(app,/const budgetTitles=\{budget:'Budget',otherBudget:'Product Budget'/);
  assert.match(app,/updatePageBalanceTitle\(document\.querySelector\('\.panel\.active'\)\?\.id\|\|t\)/);
  assert.match(html,/id="pageContextIcon"/);
});
test("View All is available for any saved Budgets and displays every migrated record", () => {
  assert.match(app,/const recent=showAllBudgetEntries\?entries:entries\.slice\(0,8\)/);
  assert.match(app,/allButton\.hidden=entries\.length===0/);
  assert.match(app,/function ensureLegacyBudgetPlans\(\)[\s\S]*?plan\.products[\s\S]*?plan\.items/);
  assert.match(app,/db\.budgetPlans\[newKey\]=\{\.\.\.plan,id,name:[\s\S]*?rows,/);
});
test("Planned Products render as a responsive accessible grid with editable controls", () => {
  const row=app.slice(app.indexOf("function budgetEditorRow"),app.indexOf("function renderBudgetComparison"));
  assert.match(row,/class="budget-edit-row" role="row"/);
  assert.match(row,/data-field="product"/);
  assert.match(row,/data-field="quantity"/);
  assert.match(row,/data-field="rate"/);
  assert.match(row,/data-field="total"/);
  assert.doesNotMatch(row,/<tr|<td/);
  const renderer=app.slice(app.indexOf("function renderBudgetCreatePage"),app.indexOf("function openBudgetProductRowFocus"));
  assert.match(renderer,/class="budget-entry-table" role="table"/);
  assert.match(renderer,/class="budget-entry-body" role="rowgroup"/);
  assert.match(css,/#budgetCreatePage \.budget-entry-head/);
  assert.match(css,/#budgetCreatePage \.budget-edit-row/);
  assert.match(css,/@media\(max-width:560px\)[\s\S]*?\.budget-number-cell small/);
});


test("Budget Hub routes to Bazar List and both Other Budget planning tools", () => {
  assert.match(html, /id="budget" class="panel budget-hub-page"/);
  assert.match(html, /data-go="bazar"/);
  assert.match(html, /data-go="otherBudgetHub"/);
  assert.match(html, /data-go="otherBudget"/);
  assert.match(html, /data-go="generalBudgetPage"/);
  assert.match(app, /const budgetChildPages=\[[^;]*'otherBudgetHub'[^;]*'bazarCheckoutPage'/);
});
test("Purchase Bazar List dropdown reliably collapses from its up arrow, outside click and Escape", () => {
  const helper=app.match(/function setPurchaseBazarDropdownOpen\(open\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(helper,"dropdown open-state helper exists");
  assert.match(helper,/menu\.hidden=!expanded/);
  assert.match(helper,/button\.setAttribute\('aria-expanded',String\(expanded\)\)/);
  const handlers=app.slice(app.indexOf("$('purchaseBazarDropdownToggle').addEventListener('click'"),app.indexOf("$('purchaseBazarListOptions').addEventListener('click'"));
  assert.match(handlers,/getAttribute\('aria-expanded'\)!=='true'/);
  assert.match(handlers,/setPurchaseBazarDropdownOpen\(opening\)/);
  assert.match(handlers,/document\.addEventListener\('pointerdown'/);
  assert.match(handlers,/!dropdown\.contains\(event\.target\)/);
  assert.match(handlers,/document\.addEventListener\('keydown'/);
  assert.match(handlers,/event\.key!=='Escape'/);
  assert.match(handlers,/setPurchaseBazarDropdownOpen\(false\)/);
  assert.match(css,/\.purchase-bazar-list-menu\[hidden\]\{display:none!important\}/);
});

test("Bazar List is optional, adds checked products without clearing manual lines, and then collapses", () => {
  assert.match(html, /id="purchaseBazarList"/);
  assert.match(html, /id="purchaseBazarDropdownToggle"/);
  assert.match(html, /id="purchaseBazarListMenu"[^>]*hidden/);
  assert.match(html, /id="purchaseBazarListOptions"/);
  assert.match(html, /id="purchaseBazarList"[^>]*hidden/);
  assert.match(html, /purchase-bazar-dropdown-arrow/);
  assert.ok(app.includes("function setPurchaseBazarDropdownOpen(open)"));
  assert.match(app, /purchaseBazarDropdownToggle.*aria-expanded/);
  assert.doesNotMatch(html, /Manual purchase/);
  assert.match(html, /id="bazarPurchasePicker"[^>]*hidden/);
  assert.doesNotMatch(html, /id="bazarReopenPicker"/);
  assert.match(html, /id="bazarPurchaseSelectAll"/);
  assert.match(html, /id="bazarAddSelectedProducts"/);
  assert.match(app, /function renderPurchaseBazarPicker\(listId,show=true\)/);
  assert.match(app, /panel\.hidden=!show/);
  const restore=app.slice(app.indexOf("function restorePurchaseDraft()"),app.indexOf("function resetPurchaseForm()"));
  assert.match(restore, /renderPurchaseBazarPicker\(draft\.bazarListId,false\)/);
  const startPurchase=app.slice(app.indexOf("async function startBazarPurchase"),app.indexOf("async function handlePurchaseBazarListChange"));
  assert.match(startPurchase, /resetPurchaseForm\(\)/);
  assert.doesNotMatch(startPurchase, /renderPurchaseBazarPicker|purchaseBazarList'\)\.value=String\(listId/);
  const selectList=app.slice(app.indexOf("async function handlePurchaseBazarListChange"),app.indexOf("async function addSelectedBazarProductsToPurchase"));
  assert.match(selectList, /renderPurchaseBazarPicker\(selected\)/);
  assert.match(app, /panel\.hidden=false/);
  assert.match(app, /data-bazar-purchase-item/);
  assert.match(app, /function loadPurchaseLinesFromBazarList\(listId\)/);
  assert.match(app, /selectedBazarItems/);
  assert.match(app, /bazarRemainingQty:remaining/);
  assert.match(app, /function addSelectedBazarProductsToPurchase\(\)/);
  assert.match(app, /\$\('bazarPurchasePicker'\)\.hidden=true;[\s\S]*?\$\('purchaseBazarList'\)\.value='';[\s\S]*?\$\('purchaseBazarList'\)\.dataset\.loadedListId='';/);
  assert.doesNotMatch(app.match(/async function handlePurchaseBazarListChange\(\)[\s\S]*?\n\}/)?.[0]||'', /Replace the current purchase lines|purchaseLines=\[defaultPurchaseLine\(\)\]/);
  assert.match(app, /bazarListId:sourceBazarList\?\.id\|\|linkedBazarListIds\[0\]/);
  assert.match(app, /renderPurchaseBazarPicker\(listId\)/);
  assert.match(app, /new Set\(\[previousBazarListId,values\.bazarListId,\.\.\.lines\.map\(line=>String\(line\.bazarListId\|\|''\)\)\]\.filter\(Boolean\)\)\.forEach\(listId=>syncBazarListPurchaseProgress\(listId\)\)/);
  assert.match(app, /syncBazarListPurchaseProgress\(b\.bazarListId\)/);
  assert.match(app, /data-bazar-purchase/);
  assert.doesNotMatch(app, /if\(sourceBazarList&&!supplierInput\)/);
  assert.match(app, /if\(unpaid>0&&db\.settings\.requireSupplierForDuePurchase&&!supplierInput\)/);
  assert.doesNotMatch(app, /bazarReopenPicker/);
  assert.doesNotMatch(html.match(/<section id="bazar" class="panel">[\s\S]*?<\/section>/)?.[0]||"", /Back to Budget/);
});

test("Bazar List picker shows each planned line amount and Grand Total across all items", () => {
  const amountSource=app.match(/function bazarListPlannedItemAmount\(item\)\{[\s\S]*?\n\}/)?.[0];
  const totalSource=app.match(/function bazarListGrandTotal\(list\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(amountSource,"planned item amount helper exists");
  assert.ok(totalSource,"Bazar List grand total helper exists");
  const amount=runInNewContext("(" + amountSource + ")",{bazarPlanAmount:(q,r)=>Number((Math.max(0,Number(q)||0)*Math.max(0,Number(r)||0)).toFixed(2)),latestPurchaseRateForProduct:()=>null});
  const total=runInNewContext("(" + totalSource + ")",{bazarListPlannedItemAmount:amount});
  const items=[{product:"Rice",plannedQty:5,plannedRate:70,plannedAmount:350},{product:"Oil",plannedQty:2,plannedRate:180,plannedAmount:360},{product:"Tea",plannedQty:1,plannedRate:150,plannedAmount:150},{product:"Sugar",plannedQty:2,plannedRate:130,plannedAmount:260}];
  assert.equal(total({items}),1120);
  assert.equal(total({items:[...items,{product:"",plannedAmount:999}]}),1120);
  assert.equal(total({items:items.map(item=>({...item,purchasedQty:item.plannedQty}))}),1120);
  const picker=app.slice(app.indexOf("function renderPurchaseBazarPicker"),app.indexOf("function loadPurchaseLinesFromBazarList"));
  assert.match(picker,/bazarPurchaseGrandTotal/);
  assert.match(picker,/bazarListGrandTotal\(list\)/);
  assert.match(picker,/bazarListPlannedItemAmount\(item\)/);
  assert.ok(html.includes('id="bazarPurchaseGrandTotal"'));
  assert.match(css,/\.bazar-purchase-grand-total/);
});

test("Bazar List overview and Purchase Form dropdown share Pending-first ordering", () => {
  const progressSource=app.match(/function bazarListProgress\(list\)\{[\s\S]*?\n\}/)?.[0];
  const sortSource=app.match(/function sortBazarListsByProgress\(lists\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(progressSource, "bazarListProgress helper exists");
  assert.ok(sortSource, "shared Bazar List sorting helper exists");
  const progress=runInNewContext("(" + progressSource + ")");
  const sort=runInNewContext("(" + sortSource + ")", {bazarListProgress:progress});
  const pendingOld={id:"pending-old",updatedAt:"2026-12-01",items:[{plannedQty:5,purchasedQty:0}]};
  const pendingNew={id:"pending-new",updatedAt:"2026-12-03",items:[{plannedQty:2,purchasedQty:0}]};
  const partial={id:"partial",updatedAt:"2026-12-09",items:[{plannedQty:10,purchasedQty:5},{plannedQty:4,purchasedQty:0}]};
  const completed={id:"completed",updatedAt:"2026-12-10",items:[{plannedQty:10,purchasedQty:10}]};
  assert.equal(progress(partial).statusLabel, "1/2 purchased");
  assert.deepEqual(Array.from(sort([completed,partial,pendingOld,pendingNew])).map(item=>item.id), ["pending-new","pending-old","partial","completed"]);
  assert.match(app, /const lists=sortBazarListsByProgress\(db\.bazarLists\.filter/);
  assert.match(app, /const lists=sortBazarListsByProgress\(db\.bazarLists\)/);
  assert.match(app, /progress\.statusRank===0\?progress\.pending\.length\+' pending':progress\.statusLabel/);
});
test("Purchase Form hides Category and Type and reads classification from the Product List", () => {
  const template=app.match(/function purchaseLineTemplate\(line,index\)\{[\s\S]*?function applyPurchaseLineAmount/);
  assert.ok(template);
  assert.doesNotMatch(template[0], /pl-category|pl-product-type|Product type|Category <select/);
  assert.match(html, /id="addProductCatalogForm"/);
  assert.match(html, /id="productCatalogSettingsList"/);
  assert.match(html, /id="newProductCatalogCategory"/);
  assert.match(html, /id="newProductCatalogType"/);
  assert.match(app, /function renderProductCatalogSettings\(\)/);
  assert.match(app, /function ensureProductCatalogEntry\(/);
  assert.match(app, /function defaultPurchaseLine\(product=''\)[\s\S]*?category:'Uncategorised',productType:'Other'/);
  assert.match(app, /line\.category=String\(defaults\?\.category\|\|'Other'\)/);
  assert.match(app, /productMasterDefaults\(l\.product\)\|\|\{\}/);
});
test("Product List and Product Dictionary are combined into one bilingual Product Catalogue", () => {
  assert.match(html, /summary>Product Catalogue<\/summary>/);
  assert.doesNotMatch(html, /Product Dictionary · English \/ বাংলা/);
  assert.doesNotMatch(html, /id="productDictionaryList"|id="addProductDictionaryForm"|id="productDictionarySearch"/);
  assert.match(html, /id="newProductCatalogName"/);
  assert.match(html, /id="newProductCatalogBangla"/);
  assert.match(html, /id="newProductCatalogCategory"/);
  assert.match(html, /id="newProductCatalogType"/);
  assert.match(html, /id="newProductCatalogMeal"/);
  assert.match(app, /function renderProductDictionary\(\)\{renderProductCatalogSettings\(\)\}/);
  assert.match(app, /function syncProductCatalogEntry\(entry\)/);
  assert.match(app, /function normalizeUnifiedProductCatalog\(\)/);
  assert.match(app, /normalizePurchaseBillNumbers\(\);[\s\S]*?normalizeUnifiedProductCatalog\(\);/);
  assert.match(app, /db\.settings\.productCatalogueUnifiedV1=true/);
  assert.match(app, /data-product-catalog-bangla/);
  assert.match(app, /data-product-catalog-meal/);
});
test("Default product categories and types are assigned automatically", () => {
  assert.match(app, /const DEFAULT_PRODUCT_CATEGORIES=\[/);
  assert.match(app, /const DEFAULT_PRODUCT_TYPES=\[/);
  assert.match(app, /function defaultProductClassification\(english,bangla=''\)/);
  assert.match(app, /category:'Staples',productType:'Grains & Flour',meal:true/);
  assert.match(app, /category:'Vegetables',productType:'Vegetables',meal:true/);
  assert.match(app, /category:'Household',productType:'Cleaning Supplies',meal:false/);
  assert.match(app, /category:'Assets',productType:'Assets',meal:false/);
  assert.match(app, /const savedCategory=legacyCategory&&\(!firstUnifiedMigration/);
  assert.match(app, /const historyFor=product=>/);
  assert.match(app, /normalizePurchaseBillNumbers\(\);[\s\S]*?normalizeUnifiedProductCatalog\(\);/);
});
test("Meals defaults follow product classification and preserve saved user choices", () => {
  assert.match(app, /const updateMealDefault=\(\)=>\{[\s\S]*?productDictionaryMatch\(english\)\|\|productDictionaryMatch\(bangla\)/);
  assert.match(app, /meal:typeof item\?\.meal==='boolean'\?item\.meal:defaults\.meal/);
  assert.match(app, /firstUnifiedMigration&&db\.settings\.mealDictionaryDefaultsApplied===true&&storedMeal===true&&guessed\.meal===false\?false:storedMeal/);
  assert.match(app, /current\.meal=!!row\.querySelector\('\[data-product-catalog-meal\]'\)\?\.checked/);
  assert.match(app, /db\.settings\.productCatalogueUnifiedV1=true/);
});
test("Reports use Product List Category and Type and Bazar List exports include both fields", () => {
  assert.match(app, /productMasterDefaults\(l\.product\)\?\.productType\|\|l\.productType/);
  assert.match(app, /category:String\(productMasterDefaults\(line\.product\)\?\.category/);
  assert.match(app, /type:String\(productMasterDefaults\(line\.product\)\?\.productType/);
  assert.match(app, /function bazarListReportDocumentHtml\(list\)/);
  assert.match(app, /<th>Category<\/th><th>Type<\/th>/);
  assert.match(app, /function exportBazarListReport\(format,listId=activeBazarListId\)/);
  assert.match(app, /data-bazar-report-excel/);
  assert.match(app, /data-bazar-report-pdf/);
  assert.match(app, /exportBazarListReport\('excel',reportExcel\.dataset\.bazarReportExcel\)/);
  assert.match(app, /exportBazarListReport\('pdf',reportPdf\.dataset\.bazarReportPdf\)/);
  assert.match(html, /id="bazarReportExcel"/);
  assert.match(html, /id="bazarReportPdf"/);
});
test("Bazar List uses saved purchase bills and preserves partially purchased history", () => {
  assert.match(app, /function confirmBazarCheckout\(\)/);
  assert.match(app, /db\.purchaseBills\.unshift\(bill\)/);
  assert.match(app, /bazarListId:list\.id/);
  assert.match(app, /preservedPurchased/);
  assert.match(app, /function renderBazarShopping\(\)[\s\S]*?bazarPurchasedSummary/);
  assert.match(html, /id="bazarPurchasedSummary"/);
});
test("Bazar counter checkout supports current shop, positive rates and live item payment splits", () => {
  assert.match(html, /id="bazarCurrentShopName"/);
  assert.match(html, /id="bazarApplyCurrentShop"/);
  assert.match(app, /bazarApplyCurrentShop[\s\S]*?quantity>0&&shopField/);
  assert.ok(app.includes("if(!(item.rate>0)||!Number.isFinite(item.rate))"));
  assert.match(app, /data-bazar-line-payment/);
  assert.match(app, /allocateBazarLinePayments\(previewItems,group\.cash,group\.bank\)/);
  assert.match(html, /distributed across shop bills in list order/);
});

test("Bazar planned product rows auto-fill previous rate and support editable rate/amount calculations", () => {
  const amountSource=app.match(/function bazarPlanAmount\(quantity,rate\)\{[\s\S]*?\n\}/)?.[0];
  const rateSource=app.match(/function bazarPlanRateFromAmount\(amount,quantity\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(amountSource&&rateSource);
  const calculations=runInNewContext("(()=>{"+amountSource+";"+rateSource+";return {bazarPlanAmount,bazarPlanRateFromAmount}})()");
  assert.equal(calculations.bazarPlanAmount(3,42.5),127.5);
  assert.equal(calculations.bazarPlanRateFromAmount(127.5,3),42.5);
  assert.equal(calculations.bazarPlanRateFromAmount(100,0),0);
  const row=app.slice(app.indexOf("function bazarPlanRow(item={})"),app.indexOf("function createBazarList()"));
  assert.match(row,/data-bazar-plan-rate/);
  assert.match(row,/data-bazar-plan-amount/);
  assert.match(row,/previous\?\.converted\?Math\.max\(0,Number\(previous\.rate\)\|\|0\):0/);
  assert.match(row,/data-bazar-plan-last-rate/);
  assert.match(row,/changedField==='amount'[\s\S]*?bazarPlanRateFromAmount/);
  assert.match(row,/changedField==='rate'[\s\S]*?bazarPlanAmount/);
  assert.match(app,/plannedRate:Math\.max\(0,Number\(row\.querySelector\('\[data-bazar-plan-rate\]'\)/);
  assert.match(app,/plannedAmount:Math\.max\(0,Number\(row\.querySelector\('\[data-bazar-plan-amount\]'\)/);
  assert.match(app,/const plannedCost=item\.plannedAmount!==undefined/);
  assert.match(css,/#bazarCreatePage \.bazar-plan-row\{[\s\S]*?min-width:570px/);
  assert.match(css,/#bazarCreateItems\{display:block[\s\S]*?overflow-x:auto/);
});
test("Bazar List offers saved products and displays latest purchase rate, date and supplier", () => {
  assert.ok(app.includes("function renderProductNameSuggestions(){"));
  assert.ok(app.includes("db.productNames.forEach(name=>"));
  assert.ok(app.includes("supplier:String(bill.supplier||'')"));
  assert.ok(app.includes("function bazarPreviousPurchaseRateLabel(product,unit)"));
  assert.ok(app.includes("data-bazar-plan-last-rate"));
  assert.ok(app.includes("data-bazar-last-rate"));
  assert.ok(app.includes("data-bazar-extra-last-rate"));
  assert.ok(css.includes(".bazar-previous-rate"));
});
test("Bazar Shopping pre-fills a compatible previous rate but keeps the field editable", () => {
  assert.ok(app.includes("suggestedRate=!savedRate&&previous?.converted?Number(previous.rate):0"));
  assert.ok(app.includes("item.rateSource=rateInput?.dataset.userEdited==='true'?'manual':rateInput?.dataset.previousRate==='true'?'previous'"));
  assert.ok(app.includes("function updateBazarExtraProductReference(row)"));
  assert.ok(app.includes("event.target.dataset.userEdited='true'"));
});
test("Bazar checkout groups bills by shop and keeps Cash, Bank and Due within each bill", () => {
  assert.match(app, /function bazarCheckoutGroups\(list\)/);
  assert.match(app, /function allocateBazarLinePayments\(items,cashTarget,bankTarget\)/);
  assert.match(app, /cashPaid:group\.cash,bankPaid:group\.bank,credit:due/);
  assert.match(app, /const cashError=paymentBalanceError\('Cash',cashTotal\),bankError=paymentBalanceError\('Bank',bankTotal\)/);
});
test("Bazar lists and General Budgets normalize after cloud restore", () => {
  assert.match(app, /function normalizeBudgetPlanningCollections\(\)/);
  assert.match(app, /normalizeBudgetPlanningCollections\(\);[\s\S]*?db\.suppliers=/);
  assert.match(app, /db\.bazarLists=\(Array\.isArray\(db\.bazarLists\)/);
});
test("General Budgets can link regular expenses, purchase bills and Bazar checkouts", () => {
  assert.match(html, /id="expenseGeneralBudget"/);
  assert.match(html, /id="purchaseGeneralBudget"/);
  assert.match(html, /id="bazarGeneralBudget"/);
  assert.match(app, /generalBudgetId:layout\.generalBudget\?\(\$\('expenseGeneralBudget'\)\?\.value\|\|''\):\(existingExpense\?\.generalBudgetId\|\|''\)/);
  assert.match(app, /generalBudgetId:\$\('purchaseGeneralBudget'\)\?\.value/);
  assert.match(app, /generalBudgetId:list\.generalBudgetId\|\|''/);
  assert.match(app, /function generalBudgetActual\(plan\)/);
});
test("Meals applies member date eligibility and preserves daily checkbox history", () => {
  assert.match(app, /function mealMemberEnabled\(member,date\)\{return mealPersonInDateRange\(member,date,false\)/);
  assert.match(app, /function mealPersonInDateRange\(name,date,isGuest=false\)/);
  assert.match(app, /data-meal-count=/);
  assert.match(app, /const ownChecked=enabled\?mealCountFromChecks\(count,savedChecks\):0/);
  assert.match(app, /db\.mealPlan\.memberStatus\[date\]\[member\]=toggle\.checked;save\(\);renderMeals\(\)/);
  assert.doesNotMatch(app, /if\(toggle\.checked\)\{db\.mealPlan\.memberChecks/);
  const countSource=app.match(/function mealCountFromChecks\(count,saved\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(countSource);
  const mealCount=runInNewContext("(()=>{"+countSource+";return mealCountFromChecks})()");
  assert.equal(mealCount(3,[true,false,true]),2);
  assert.equal(mealCount(3,undefined),3);
  assert.equal(mealCount(0,[]),0);
});
test("Meals assigns each guest to one member and counts a guest only once", () => {
  assert.match(app, /function mealGuestAssignedHost\(guest\)/);
  assert.match(app, /return db\.familyMembers\.find\(member=>names\.some/);
  assert.match(app, /function mealMemberGuestNames\(member,date\)[\s\S]*?mealGuestAssignedTo\(guest,member\)/);
  assert.match(app, /function mealGuestCheckState\(guest,member,date\)[\s\S]*?record\?\.state/);
  assert.match(app, /guestChecks\[date\]\[guest\]=\{state:/);
  assert.match(app, /Host Member<select data-meal-assign-guest=/);
  assert.match(app, /Host member <select data-report-meal-assign-guest=/);
  assert.match(html, /Member &amp; Guest Meal Dates/);
  assert.match(app, /data-meal-person-start/);
  assert.match(css, /meal-guest-host-field select/);
  const hostSource=app.match(/function mealGuestAssignedHost\(guest\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(hostSource);
  const guestHost=runInNewContext("(()=>{"+hostSource+";return mealGuestAssignedHost})()",{
    db:{familyMembers:["A","B"],mealPlan:{guestAssignments:{guest:["A","B"]}}},
    mealPersonKey:name=>String(name||"").trim().toLowerCase()
  });
  assert.equal(guestHost("Guest"),"A");
});
test("Dashboard Layout can independently hide and show all eight existing Dashboard sections", () => {
  const sections = [
    ["quickExpenses", "overviewSectionQuickExpenses"],
    ["accountTotals", "overviewSectionAccountTotals"],
    ["incomeTotals", "overviewSectionIncomeTotals"],
    ["quickSuppliers", "overviewQuickSuppliersPanel"],
    ["todayActivity", "overviewSectionActivity"],
    ["quickActions", "overviewSectionQuickActions"],
    ["recentExpenses", "overviewSectionRecentExpenses"],
    ["todayQuests", "overviewSectionTodayQuests"],
  ];
  assert.match(html, /id="dashboardLayoutSettingsList"/);
  assert.match(html, /id="dashboardLayoutShowAll"/);
  assert.match(html, /id="dashboardLayoutReset"/);
  for (const [key, elementId] of sections) {
    assert.match(app, new RegExp("key:'" + key + "'"));
    assert.match(app, new RegExp("elementId:'" + elementId + "'"));
    assert.match(html, new RegExp('id="' + elementId + '"'));
  }
  assert.match(app, /function dashboardLayoutStorageKey\(\)[\s\S]*?cloudUser\?\.id/);
  assert.match(app, /localStorage\.setItem\(dashboardLayoutStorageKey\(\),JSON\.stringify\(normalized\)\)/);
  assert.match(app, /node\.hidden=!visible/);
  assert.match(app, /renderDashboardLayoutSettings\(\);/);
  assert.match(app, /renderSalesMemoList\(\);applyDashboardSectionVisibility\(\);/);
  assert.match(css, /\.dashboard-layout-settings-list\{display:grid/);
  assert.match(css, /\.dashboard-layout-toggle\{min-height:44px/);
  assert.match(html, /Choose which sections appear on this device's Dashboard/);
});
test("Expenses use the default name, rate, quantity, amount and payment layout with collapsed optional details", () => {
  const formStart = html.indexOf('<form id="expenseForm"');
  const formEnd = html.indexOf('</form>', formStart);
  const form = formStart >= 0 && formEnd >= formStart ? html.slice(formStart, formEnd + 7) : "";
  assert.ok(form, "Expense form exists");
  assert.ok(form.includes('id="expenseAmount"') && form.includes('required'));
  assert.ok(form.includes('<details id="expenseMoreDetails"'));
  assert.ok(form.includes('summary>More Details'));
  assert.ok(form.includes('id="paymentType"><option>Cash</option><option>Bank</option><option>Due</option>'));
  assert.ok(form.includes('id="dueFields" class="due-fields" hidden'));
  assert.ok(!form.includes('class="hint') && !form.includes('placeholder='));
  assert.ok(!form.includes('expense-cost-hint'));
  assert.ok(app.includes("$('expenseAmount').oninput"));
  assert.ok(form.includes('data-expense-layout-field="expenseName"'));
  assert.ok(form.includes('data-expense-layout-field="rate"'));
  assert.ok(form.includes('data-expense-layout-field="quantity"'));
  assert.ok(form.includes('data-expense-layout-field="paymentType"'));
  assert.match(app,/function normalizeExpenseFormLayout\(/);
  assert.match(app,/function applyExpenseFormLayout\(/);
  assert.match(app,/function saveExpenseFormLayout\(/);
  assert.match(app,/function setupExpenseFormLayoutSettings\(/);
  assert.match(app,/if\(layout\.rate\)amount=Number\(\(quantity\*rate\)\.toFixed\(2\)\)/);
  assert.ok(app.includes("paymentBalanceError(outgoingMethod,amount"));
  assert.ok(app.includes("expenseSettledAmount(existing)"));
  assert.ok(app.includes("amount<settled"));
});


test("Expense Name is typeable with suggestions from its separate saved expense-name list", () => {
  const formStart = html.indexOf('<form id="expenseForm"');
  const formEnd = html.indexOf('</form>', formStart);
  const form = formStart >= 0 && formEnd >= 0 ? html.slice(formStart, formEnd + 7) : "";
  assert.ok(form.includes('<input id="expenseName" type="text" list="expenseNameSuggestions"'));
  assert.ok(form.includes('<datalist id="expenseNameSuggestions"></datalist>'));
  assert.ok(!form.includes('id="addExpenseName"'));
  assert.ok(app.includes("function normalizeExpenseName(value)"));
  assert.ok(app.includes("function resolveExpenseName(value)"));
  assert.ok(app.includes("function registerExpenseName(value)"));
  assert.ok(app.includes("const name=resolveExpenseName($('expenseName').value)"));
  assert.ok(app.includes("registerExpenseName(name)"));
  const suggestionStart = app.indexOf("function renderExpenseNameSuggestions()");
  const suggestionEnd = app.indexOf("\n}", suggestionStart);
  const suggestions = suggestionStart >= 0 && suggestionEnd >= 0 ? app.slice(suggestionStart, suggestionEnd + 2) : "";
  assert.ok(suggestions.includes("db.expenseNames"));
  assert.ok(!/productDictionary|productNames/.test(suggestions));
});
test("Expense Form Layout defaults are retained and each optional field can be selected in Settings", () => {
  for (const id of ["expenseFormLayoutSettingsList","expenseFormLayoutReset"]) assert.ok(html.includes('id="'+id+'"'));
  assert.ok(html.includes("<h3>Expense Form Layout</h3>"));
  for (const key of ["expenseName","rate","quantity","expenseAmount","paymentType","costOwner","unit","generalBudget","category","date","note"]) {
    assert.ok(app.includes("key:'"+key+"'"),"missing layout field "+key);
    assert.ok(html.includes('data-expense-layout-field="'+key+'"'),"field is not controlled by layout: "+key);
  }
  const defaults=app.slice(app.indexOf("const EXPENSE_FORM_LAYOUT_FIELDS="),app.indexOf("function normalizeExpenseFormLayout"));
  for(const key of ["expenseName","expenseAmount","paymentType"]) assert.ok(defaults.includes("key:'"+key+"'")&&defaults.includes("required:true"));
  for(const key of ["rate","quantity","costOwner","unit"]) assert.ok(defaults.includes("key:'"+key+"'")&&defaults.includes("defaultVisible:true"));
  for(const key of ["generalBudget","category","date","note"]) assert.ok(defaults.includes("key:'"+key+"'")&&defaults.includes("defaultVisible:false"));
  assert.match(defaults,/key:'moreDetails',label:'More Details',defaultVisible:false,section:true/);
  for(const key of ["costOwner","generalBudget","category","date","note"]) assert.match(defaults,new RegExp("key:'"+key+"'[^}]*moreDetailsField:true"));
  assert.ok(app.includes("db.settings.expenseFormLayout=normalized"));
  assert.ok(app.includes("node.hidden=normalized[node.dataset.expenseLayoutField]===false"));
  assert.match(app,/data-expense-layout-toggle="\$\{field.key\}"/);
  assert.match(app,/sectionVisible=normalized\.moreDetails!==false/);
  assert.match(app,/details\.hidden=!sectionVisible\|\|!hasVisibleField/);
  assert.match(app,/expense-form-layout-section-toggle/);
  assert.match(app,/expense-form-layout-subtoggle/);
  const formStart=html.indexOf('<form id="expenseForm"');
  const detailStart=html.indexOf('<details id="expenseMoreDetails"',formStart);
  const unitStart=html.indexOf('data-expense-layout-field="unit"',formStart);
  assert.ok(unitStart>formStart&&unitStart<detailStart,"Unit must appear before More Details");
  assert.match(app,/expenseFormLayoutVersion!==2/);
  assert.match(app,/expenseFormLayout\.unit=true/);
  assert.ok(css.includes(".expense-rate-quantity-grid"));
  assert.ok(css.includes(".expense-form-layout-list"));
});
test("Menu Layout defaults to the requested groups and pages and supports independent visibility", () => {
  const navStart = html.indexOf('<nav id="sideNav"');
  const navEnd = html.indexOf('</nav>', navStart);
  const nav = navStart >= 0 && navEnd >= navStart ? html.slice(navStart, navEnd) : "";
  assert.ok(nav.includes('data-menu-section="overview"'));
  assert.equal(nav.includes('side-menu-section-number'), false);
  for (const number of ['01','02','03','04','05','06','07']) assert.equal(nav.includes('>'+number+'</span>'), false);
  assert.equal(app.includes('side-menu-section-number'), false);
  assert.equal(app.includes('number.textContent=String(index+1)'), false);
  assert.ok(nav.includes('data-menu-item="overview-dashboard" data-tab="home"'));
  assert.ok(nav.includes('data-menu-item="transactions-expenses" data-tab="expenseEntries"'));
  assert.ok(nav.includes('data-menu-item="transactions-income" data-tab="income"'));
  assert.ok(nav.includes('data-menu-item="transactions-sales" data-tab="sales"'));
  assert.ok(nav.includes('data-menu-item="setup-profile" data-tab="profile"'));
  assert.ok(nav.includes('data-menu-item="setup-settings" data-tab="settings"'));
  assert.ok(nav.includes('Profile &amp; Setting</span>'));
  assert.ok(nav.includes('data-menu-item="operations-inventory" data-tab="inventory"'));
  assert.ok(nav.includes('data-menu-item="operations-budget" data-tab="budget"'));
  assert.ok(nav.includes('data-menu-item="reports-all" data-report-go="all"'));
  for (const key of ["accounts","family"]) assert.ok(nav.includes('data-menu-section="'+key+'"'));
  assert.equal(nav.includes('accounts-outstanding'), false);
  assert.equal(nav.includes('data-tab="accountDueSettlement"'), false);
  const accountMenu = app.match(/const MENU_LAYOUT_SECTIONS=\[([\s\S]*?)\];/)?.[1] || "";
  assert.equal(accountMenu.includes("accounts-outstanding"), false);

  assert.ok(html.includes('id="menuLayoutSettingsList"'));
  assert.ok(html.includes('id="menuLayoutShowAll"'));
  assert.ok(html.includes('id="menuLayoutReset"'));
  assert.ok(html.includes('class="settings-card menu-layout-settings-card"'));
  assert.ok(css.includes(".menu-layout-settings-card>summary::after{content:'＋'"));
  assert.ok(css.includes(".menu-layout-settings-card[open]>summary::after{content:'−'"));
  assert.ok(css.includes(".menu-layout-group-summary::after{content:'＋'"));
  assert.ok(css.includes(".menu-layout-group-details[open]>.menu-layout-group-summary::after{content:'−'"));
  assert.match(app, /const expandedGroups=new Set/);
  assert.match(app, /data-menu-layout-group-details=/);
  assert.match(app, /data-menu-group-toggle=/);
  assert.match(app, /data-menu-item-toggle=/);
  assert.match(app, /aria-label="Show \$\{esc\(section\.label\)\} in menu"/);
  assert.match(app, /const SIDE_MENU_DEFAULT_ORDER=\['overview','transactions','setup','operations','reports','accounts','family'\]/);
  assert.match(app, /const MENU_LAYOUT_SECTIONS=\[/);
  assert.match(app, /function menuLayoutDefaults\(\)/);
  assert.match(app, /const groups=\{overview:true,transactions:true,setup:true,operations:true,reports:true,accounts:false,family:false\}/);
  assert.match(app, /'transactions-purchase','transactions-quick-expenses','operations-production'/);
  assert.match(app, /'reports-members','reports-production','reports-cost','reports-income','reports-sales','reports-creditors','reports-debitors','reports-assets','reports-purchase'/);
  assert.match(app, /const items=Object\.fromEntries\(MENU_LAYOUT_SECTIONS\.flatMap/);
  assert.ok(!app.includes("'reports-all'].forEach"));
  assert.match(app, /groups\.setup=true;items\['setup-settings'\]=true/);
  assert.match(app, /section\.key==='setup'\?'disabled':''/);
  assert.match(app, /item\.key==='setup-settings'\?'disabled':''/);
  assert.match(app, /function applyMenuLayoutVisibility\(/);
  assert.match(app, /function renderMenuLayoutSettings\(/);
  assert.match(app, /function saveMenuLayoutVisibility\(/);
  assert.match(app, /function setupMenuLayoutSettings\(/);
  assert.match(app, /dayquest_menu_layout_v1/);
  assert.match(app, /setupMenuLayoutSettings\(\);applyMenuLayoutVisibility\(\)/);
  assert.match(css, /\.menu-layout-settings-list\{display:grid/);
  assert.match(css, /#sideNav \[data-menu-item\]\[hidden\]\{display:none!important\}/);
  assert.match(css, /menu-layout-group-toggle input:disabled/);
});
test("A supplier's opening balance, repayments and new due purchase combine into one correct remaining total", () => {
  const openingSource=app.match(/function openingBalanceRemainingAt\(item,asOfDate=today\(\)\)\{[\s\S]*?\n\}/)?.[0];
  const partySource=app.match(/function accountPartyBalance\(recentAmount,openingItems,asOfDate=today\(\)\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(openingSource&&partySource);
  const calculate=runInNewContext("(()=>{"+openingSource+";"+partySource+";return accountPartyBalance})()",{today:()=>"2026-12-10"});
  const result=calculate(1350,[{amount:6800,date:"2026-01-01",settlements:[{amount:5000,date:"2026-12-05"}]}],"2026-12-10");
  assert.equal(result.openingOriginal,6800);
  assert.equal(result.openingPaid,5000);
  assert.equal(result.openingRemaining,1800);
  assert.equal(result.recent,1350);
  assert.equal(result.total,3150);
});

test("Creditors and Debtors combine balances per party and expand details only when requested", () => {
  for (const [page,total,recent,history,nextPage] of [
    ["creditors","creditorPageTotal","creditorPageRecentList","creditorPageHistoryList","debitors"],
    ["debitors","debtorPageTotal","debtorPageRecentList","debtorPageHistoryList","expenseEntries"],
  ]) {
    const start=html.indexOf('<section id="'+page+'"');
    const end=html.indexOf('<section id="'+nextPage+'"',start);
    assert.ok(start>=0 && end>start,"account panel exists: "+page);
    const panel=html.slice(start,end);
    for (const id of [total,recent,history]) assert.ok(panel.includes('id="'+id+'"'),"missing "+id);
    assert.equal((panel.match(/<details class="creditor-page-collapse">/g)||[]).length,1,"only history is a separate collapsed section");
    assert.ok(!panel.includes('creditorPageStartingList')&&!panel.includes('debtorPageStartingList'));
  }
  assert.match(app,/function accountPartyKey\(value\)/);
  assert.match(app,/const supplierGroups=new Map\(\)/);
  assert.match(app,/openingItems:\[\]/);
  assert.match(app,/class="creditor-page-party"/);
  assert.match(app,/data-creditor-total=/);
  assert.match(app,/data-opening-balance="debtor"/);
  assert.match(app,/data-debtor-income=/);
  assert.match(app,/data-debtor-expense=/);
  assert.ok(css.includes("#creditors .creditor-page-party>summary"));
  assert.ok(css.includes("#debitors .creditor-page-party>summary"));
});

test("Menu and Expense entry assets and service worker cache versions match", () => {
  const cssAsset=html.match(/style\.css\?v=([^"']+)/)?.[1];
  const appAsset=html.match(/app\.js\?v=([^"']+)/)?.[1];
  assert.ok(cssAsset&&worker.includes("./style.css?v="+cssAsset));
  assert.ok(appAsset&&worker.includes("./app.js?v="+appAsset));
  assert.match(app,/serviceWorker\.register\('\.\/sw\.js\?v=20261212-expense-print-share-v1'\)/);
});


test("Supplier total repayment uses one action and allocates oldest opening and purchase dues first", () => {
  const allocatorSource = app.match(/function allocateSupplierRepaymentTargets\(targets,amount\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(allocatorSource, "supplier repayment allocation helper exists");
  const allocate = runInNewContext("(()=>{" + allocatorSource + ";return allocateSupplierRepaymentTargets})()");
  const targets = [
    { kind: "opening", remaining: 1800 },
    { kind: "bill", remaining: 1350 },
  ];
  const result = allocate(targets, 2000);
  assert.equal(result.unallocated, 0);
  assert.equal(JSON.stringify(result.allocations.map(item => [item.target.kind, item.amount])), JSON.stringify([["opening", 1800], ["bill", 200]]));
  assert.equal(targets[0].remaining, 0);
  assert.equal(targets[1].remaining, 1150);
  assert.match(app, /function supplierRepaymentTargetsAt\(supplier,asOf=today\(\)\)/);
  assert.match(app, /allocations:billAllocations/);
  assert.match(app, /data-creditor-total=/);
  assert.match(app, />Repay Total<\/button>/);
  const creditorRenderer = app.match(/function renderCreditorsPage\(\)\{[\s\S]*?\n\}\n\$\('creditorPageShow'\)/)?.[0] || "";
  assert.ok(creditorRenderer, "creditor page renderer exists");
  assert.doesNotMatch(creditorRenderer, /data-creditor="\$\{esc\(row\.name\)\}">Pay purchases/);
  assert.doesNotMatch(creditorRenderer, /data-opening-balance="creditor" data-opening-id=/);
});

test("Supplier purchase repayment allocations are respected, while legacy payments still use FIFO", () => {
  const applySource = app.match(/function applySupplierPaymentToBillRows\(rows,payment\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(applySource, "supplier bill allocation helper exists");
  const apply = runInNewContext("(()=>{" + applySource + ";return applySupplierPaymentToBillRows})()");
  const rows = [
    { bill: { id: "bill-1", date: "2026-12-01" }, paid: 0, remaining: 1350 },
    { bill: { id: "bill-2", date: "2026-12-02" }, paid: 0, remaining: 500 },
  ];
  apply(rows, { date: "2026-12-03", amount: 200, allocations: [{ billId: "bill-2", amount: 200 }] });
  assert.equal(rows[0].remaining, 1350);
  assert.equal(rows[1].remaining, 300);
  apply(rows, { date: "2026-12-04", amount: 100 });
  assert.equal(rows[0].remaining, 1250);
});

test("Creditor and Debtor date-range transactions expand details and distinguish transaction time from recorded time", () => {
  const timestampSource = app.match(/function accountHistoryTimestamp\(record\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(timestampSource, "account history timestamp formatter exists");
  const timestamp = runInNewContext("(()=>{" + timestampSource + ";return accountHistoryTimestamp})()");
  assert.equal(timestamp({}).short, "Time not recorded");
  assert.notEqual(timestamp({ recordedAt: "2026-12-10T08:30:00.000Z" }).short, "Time not recorded");
  assert.match(app, /function accountHistoryRowMarkup\(row\)/);
  assert.match(app, /history\.map\(accountHistoryRowMarkup\)\.join\(''\)/);
  assert.match(app, /accountHistoryPurchaseDetails\(bill\)/);
  assert.match(app, /accountHistoryExpenseDetails\(item\)/);
  assert.match(app, /accountHistoryIncomeDetails\(item\)/);
  assert.match(app, /recordedAt:new Date\(\)\.toISOString\(\)/);
  assert.match(app, /data-recorded-at=/);
  assert.match(html, /<summary><span>All Transactions<\/span><\/summary>/);
  assert.match(css, /\.creditor-history-disclosure/);
  assert.match(css, /\.creditor-history-detail/);
});


test("Money amount fields replace an existing zero on focus and restore zero when left empty", () => {
  assert.match(app, /function isMoneyAmountInput\(input\)/);
  assert.match(app, /input\.dataset\.zeroEntryDefault=input\.value/);
  assert.match(app, /input\.value=''/);
  assert.ok(app.includes("input.dataset.zeroEntryCleared!=='true'"));
  assert.match(app, /if\(input\.value\.trim\(\)===''\)input\.value=input\.dataset\.zeroEntryDefault\|\|'0'/);
  assert.match(app, /document\.addEventListener\('focusin'/);
  assert.match(app, /document\.addEventListener\('focusout'/);
  assert.match(app, /20261212-expense-print-share-v1/);
  assert.match(html, /app\.js\?v=20261212-expense-print-share-v1/);
  assert.match(worker, /dayquest-cache-v334-20261212-expense-print-share-v1/);
});


test("Expenses group by normalized name only while preserving newest-first expandable original transactions", () => {
  assert.match(app, /function expenseRecordedTime\(item\)/);
  const groupSource = app.match(/function expenseGroupKey\(item\)\{[^\n]*\}/)?.[0];
  assert.ok(groupSource, "expense grouping helper exists");
  const groupKey = runInNewContext("(() => {" + groupSource + "; return expenseGroupKey})()");
  const cashTea = { name: "Tea", paymentType: "Cash", category: "Beverages", costMembers: ["Rakib"] };
  const bankTea = { name: " tea ", paymentType: "Bank", category: "Other", costMembers: [] };
  const dueTea = { name: "TEA", paymentType: "Due", duePerson: "Anando Vandar", dueDirection: "i_owe" };
  assert.equal(groupKey(cashTea), groupKey(bankTea));
  assert.equal(groupKey(bankTea), groupKey(dueTea));
  assert.notEqual(groupKey(cashTea), groupKey({ name: "Smoke", paymentType: "Cash" }));
  assert.match(app, /function expenseEntryHTML\(x,actions\)/);
  assert.match(app, /rows\.sort\(\(a,b\)=>expenseRecordedOrder\(b\)-expenseRecordedOrder\(a\)/);
  assert.ok(app.includes('Last: ${fmt(latest.date)}'));
  assert.match(app, /rows\.map\(item=>expenseGroupedEntryHTML\(item,actions\)\)\.join\(''\)/);
  assert.match(app, /let filtered=db\.expenses\.filter/);
  assert.match(app, /expenseRecordedTime\(item\)/);
  assert.match(css, /\.expense-group-details/);
});



test("Repeated expense group details show date, time and amount without repeating the expense name", () => {
  assert.match(app, /function expenseGroupedEntryHTML\(x,actions\)/);
  assert.match(app, /rows\.map\(item=>expenseGroupedEntryHTML\(item,actions\)\)\.join\(''\)/);
  const grouped = app.slice(app.indexOf("function expenseGroupedEntryHTML"), app.indexOf("function expenseHTML"));
  assert.doesNotMatch(grouped, /<div class="item-title">/);
  assert.match(grouped, /fmt\(x\.date\)/);
  assert.match(grouped, /expenseRecordedTime\(x\)/);
  assert.match(grouped, /money\(x\.amount\)/);
  assert.match(css, /\.expense-group-entry-right/);
  assert.match(grouped, /expense-group-entry-right/);
  assert.match(grouped, /aria-label="Edit expense"/);
  assert.match(grouped, /aria-label="Delete expense"/);
  assert.doesNotMatch(grouped, />Edit</);
  assert.doesNotMatch(grouped, />Delete</);
});

test("Overview Recent Transactions and All Transactions page share one full chronological event timeline", () => {
  assert.match(html, /Recent Transactions[\s\S]*?data-go="recentTransactionsPage"[\s\S]*?id="recentExpenses"/);
  assert.match(html, /id="recentTransactionsPage" class="panel/);
  assert.match(html, /id="recentTransactionsAllList"/);
  assert.match(app, /function buildRecentTransactionRows\(\)[\s\S]*?db\.expenses[\s\S]*?db\.purchaseBills[\s\S]*?db\.incomes[\s\S]*?db\.supplierPayments[\s\S]*?db\.loans[\s\S]*?db\.moneyTransfers/);
  for (const label of ["Expense repayment", "Expense collection", "Sales memo", "Sales collection", "Income collection", "Supplier repayment", "Starting creditor repayment", "Starting debtor collection", "Loan collection", "Loan repayment", "Cash / Bank transfer"]) {
    assert.ok(app.includes("'" + label + "'") || app.includes('"' + label + '"'), "missing timeline event type: " + label);
  }
  assert.match(app, /function renderRecentTransactions\(\)[\s\S]*?recentTransactionsAllList/);
  assert.match(app, /recentTransactionsPage:'Recent Transactions'/);
  assert.match(css, /\.recent-transaction-card/);
});

test("Recent Transactions sorts by recorded time and safely labels legacy entries without timestamps", () => {
  const helper = app.match(/function recentTransactionSortTime\(event\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(helper, "transaction timestamp sorter exists");
  const sortTime = runInNewContext("(" + helper + ")", {});
  assert.ok(sortTime({date:"2026-12-10",recordedAt:"2026-12-10T08:30:00.000Z"}) > sortTime({date:"2026-12-10"}));
  assert.ok(sortTime({date:"2026-12-11"}) > sortTime({date:"2026-12-10",recordedAt:"2026-12-10T23:59:59.000Z"}));
  assert.match(app, /function recentTransactionTimeLabel\(event\)[\s\S]*?Time not recorded/);
  assert.match(app, /loan\.settlements\.push\(\{id:crypto\.randomUUID\(\),amount,date,method:paymentMethod,installmentId,recordedAt:new Date\(\)\.toISOString\(\)\}\)/);
  assert.match(app, /salesMemoInitialPayment:true,recordedAt/);
});

test("Recent Transactions includes a whole purchase bill once and keeps original expense rows ungrouped", () => {
  const recent = app.slice(app.indexOf("function buildRecentTransactionRows"), app.indexOf("function recentTransactionRowHTML"));
  assert.match(recent, /db\.purchaseBills\)\?db\.purchaseBills:\[\]\)\.forEach\(bill/);
  assert.match(recent, /'purchase:'\+bill\.id/);
  assert.match(recent, /db\.expenses\)\?db\.expenses:\[\]\)\.forEach\(item/);
  assert.match(recent, /'expense:'\+item\.id/);
  assert.match(app, /function renderRecentTransactions\(\)[\s\S]*?rows\.slice\(0,8\)/);
});

test("Recent Transactions asset versions remain aligned with the service worker cache", () => {
  const cssAsset = html.match(/style\.css\?v=([^"']+)/)?.[1];
  const appAsset = html.match(/app\.js\?v=([^"']+)/)?.[1];
  assert.equal(cssAsset, "20261212-expense-print-share-v1");
  assert.equal(appAsset, "20261212-expense-print-share-v1");
  assert.ok(worker.includes("./style.css?v=" + cssAsset));
  assert.ok(worker.includes("./app.js?v=" + appAsset));
  assert.match(app, /serviceWorker\.register\('\.\/sw\.js\?v=20261212-expense-print-share-v1'\)/);
});

test("Purchase Bazar List toggle hides the open product checklist without clearing its selection", () => {
  const handler = app.match(/\$\('purchaseBazarDropdownToggle'\)\.addEventListener\('click',\(\)=>\{[\s\S]*?\n\}\);/)?.[0];
  assert.ok(handler, "Purchase Bazar List toggle handler exists");
  const closeBranch = handler.match(/if\(picker&&!picker\.hidden\)\{[\s\S]*?\n \}/)?.[0];
  assert.ok(closeBranch, "open product checklist has a dedicated close branch");
  assert.match(closeBranch, /picker\.hidden=true/);
  assert.match(closeBranch, /setPurchaseBazarDropdownOpen\(false\)/);
  assert.match(closeBranch, /return/);
  assert.doesNotMatch(closeBranch, /purchaseBazarList.*\.value\s*=|dataset\.loadedListId\s*=/);
  assert.match(handler, /if\(opening\)refreshPurchaseBazarListChoices\(\)/);
  assert.match(app, /if\(selected===previous\)\{if\(selected\)renderPurchaseBazarPicker\(selected\);return\}/);
  assert.match(app, /function renderPurchaseBazarPicker\(listId,show=true\)/);
});


test("Purchase Bazar List shows uncompleted products first and completed products in a separate lower group", () => {
  const rendererStart = app.indexOf("function renderPurchaseBazarPicker(listId,show=true){");
  const rendererEnd = app.indexOf("\nfunction loadPurchaseLinesFromBazarList", rendererStart);
  const renderer = rendererStart >= 0 && rendererEnd > rendererStart ? app.slice(rendererStart, rendererEnd) : "";
  assert.ok(renderer, "Bazar List purchase picker renderer exists");
  assert.match(renderer, /const pendingItems=items\.filter/);
  assert.match(renderer, /const completedItems=items\.filter/);
  assert.match(renderer, /Uncompleted Products/);
  assert.match(renderer, /Completed Products/);
  assert.match(renderer, /pendingItems\.length/);
  assert.match(renderer, /completedItems\.length/);
  assert.match(renderer, /bazarListGrandTotal\(list\)/);
  assert.match(css, /\.bazar-purchase-group-title/);
});


test("Expense reports support single and selected multiple expenses with family title and bottom count/total summary",()=>{
 assert.ok(html.includes('id="expenseSelectModeBtn"'));
 assert.ok(html.includes('id="expenseSelectionToolbar"'));
 assert.ok(html.includes('id="expenseSelectionShare"')&&html.includes('id="expenseSelectionPrint"'));
 assert.ok(app.includes('function expenseReportDocument(items)'));
 assert.ok(app.includes('Total Expenses: ${items.length}'));
 assert.ok(app.includes('function printExpenseRecords(items)'));
 assert.ok(app.includes('async function shareExpenseRecords(items)'));
 assert.match(app,/data-expense-share=/);
 assert.match(app,/data-expense-print=/);
 assert.match(app,/data-expense-select=/);
 assert.ok(css.includes('.expense-selection-toolbar'));
 assert.match(sw,/dayquest-cache-v334-20261212-expense-print-share-v1/);
});
