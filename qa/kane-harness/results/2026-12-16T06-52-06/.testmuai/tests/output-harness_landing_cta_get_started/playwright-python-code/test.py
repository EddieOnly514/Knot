import os
import testmu
from testmu import expect, var, set_var
from playwright.async_api import Page

testmu.configure(
    build="9a83d6fc-3b52-461c-845c-b28de1c9e4e8",
    name="Web || eddiewang || TC-80",
    tc_id="TC-80",
    network=os.getenv("NETWORK", "false").lower() == "true",
    variables={"browser_login_page": "https://www.knotride.com/login"},
    auto_heal_version="AH2",
    default_action_timeout_ms=60000,
    default_navigation_timeout_ms=60000,
    kane_run_v4=True,
)

@testmu.test
async def test(page: Page):
    async with testmu.step('Navigate to https://www.knotride.com', instruction_id='8cd9d470-87c9-4cd0-8ddb-8d4da49ed1ca'):
        await page.goto("https://www.knotride.com")
    
    async with testmu.step('Clicking Get Started link', instruction_id='f24c0d9f-34ce-4985-ad1f-44c3aa2b57cb'):
        _loc_1 = page.locator("internal:role=link[name=\"Get Started\"i]")
        
        await _loc_1.click()
    _condition_met = False
    _until_retries = 0
    while _until_retries < 10:
        print(f"[until-loop] iteration {_until_retries + 1}/10")
        async with testmu.step('Waiting for the login page to finish loading', instruction_id='f86267ee-e721-42d1-be9b-47b3c8a0b7ac'):
            await page.wait_for_timeout(1000)
        await page.wait_for_timeout(500)
        if await testmu.check_until_condition(page, "the heading 'Knot' is visible"):
            _condition_met = True
            break
        _until_retries += 1
    set_var("__result__", {"condition_met": _condition_met, "retries": _until_retries + 1})
    
    async with testmu.step('Checking whether the browser is on the login page', instruction_id='2792dc0a-b29d-4c31-97dd-aadd320c58ab'):
        set_var('browser_login_page', page.url)
    
    async with testmu.step('Assertion check', instruction_id='b20b13dc-18fc-49c0-8b54-919153be2de5'):
        await testmu.verify_assertion(page, 'Assertion check', {'operator': ['equals'], 'assertion_operands': [], 'left_operand': None, 'right_operand': None, 'operands': [], 'sub_results': [{'description': 'the browser navigates to the /login page', 'passed': True, 'operator': 'contains', 'transforms': [], 'json_path': None, 'expected': '/login', 'extracted_value': '{{browser_login_page}}', 'store_key': 'browser_login_page', 'variable_refs': {'{{browser_login_page}}': 'https://www.knotride.com/login'}}], 'sub_checks': [{'description': 'the browser navigates to the /login page', 'store_key': 'browser_login_page', 'expected_value': '/login', 'extracted_value': '{{browser_login_page}}', 'operator': 'contains', 'transforms': []}], 'composite_operator': 'and', 'claim': 'the browser navigates to the /login page'})


if __name__ == "__main__":
    testmu.run(test)