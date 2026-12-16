import os
import testmu
from testmu import expect, var, set_var
from playwright.async_api import Page

testmu.configure(
    build="3091543a-b8b2-4a2b-ab18-fa89af4ccbff",
    name="Verify Redirect for Signed-Out Visitor",
    tc_id="TC-86",
    network=os.getenv("NETWORK", "false").lower() == "true",
    variables={"redirect_to_login_page": "https://www.knotride.com/login"},
    auto_heal_version="AH2",
    default_action_timeout_ms=60000,
    default_navigation_timeout_ms=60000,
    kane_run_v4=True,
)

@testmu.test
async def test(page: Page):
    async with testmu.step('Navigate to https://www.knotride.com/matches', instruction_id='6babf1ab-b4c1-4d8f-9c59-358d04e36097'):
        await page.goto("https://www.knotride.com/matches")
    
    async with testmu.step('Navigating to /matches as a signed-out visitor', instruction_id='ad5423f2-021b-4ff9-b701-be99dd171de4'):
        await page.goto("https://www.knotride.com/matches")
    
    async with testmu.step('Reading the current page URL', instruction_id='e485610f-d51d-4645-8cef-93eb62aa18e4'):
        set_var('redirect_to_login_page', page.url)
    
    async with testmu.step('Assertion check', instruction_id='74c210bf-5b23-475c-a896-a846fdee8bb7'):
        await testmu.verify_assertion(page, 'Assertion check', {'operator': ['equals'], 'assertion_operands': [], 'left_operand': None, 'right_operand': None, 'operands': [], 'sub_results': [{'description': 'the current page is the /login page after a signed-out visitor opens /matches', 'passed': True, 'operator': 'contains', 'transforms': [], 'json_path': None, 'expected': '/login', 'extracted_value': '{{redirect_to_login_page}}', 'store_key': 'redirect_to_login_page', 'variable_refs': {'{{redirect_to_login_page}}': 'https://www.knotride.com/login'}}], 'sub_checks': [{'description': 'the current page is the /login page after a signed-out visitor opens /matches', 'store_key': 'redirect_to_login_page', 'expected_value': '/login', 'extracted_value': '{{redirect_to_login_page}}', 'operator': 'contains', 'transforms': []}], 'composite_operator': 'and', 'claim': 'a signed-out visitor opening /matches is redirected to the /login page'})


if __name__ == "__main__":
    testmu.run(test)