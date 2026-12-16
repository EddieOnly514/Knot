import os
import testmu
from testmu import expect, var, set_var
from playwright.async_api import Page

testmu.configure(
    build="2cbc3170-7a29-4582-8a2e-6724609f22c1",
    name="Validate Sign Up Button Disabled for Invalid Email",
    tc_id="TC-85",
    network=os.getenv("NETWORK", "false").lower() == "true",
    variables={"sign_up_button_enabled": "false"},
    auto_heal_version="AH2",
    default_action_timeout_ms=60000,
    default_navigation_timeout_ms=60000,
    kane_run_v4=True,
)

@testmu.test
async def test(page: Page):
    async with testmu.step('Navigate to https://www.knotride.com/signup', instruction_id='5ae0b763-2dea-4701-b77c-18480af3e4ee'):
        await page.goto("https://www.knotride.com/signup")
    
    async with testmu.step('Waiting for the email and password input to be queued', instruction_id='8df32200-9d33-464d-961f-7f318674a075'):
        await page.wait_for_timeout(1000)
    
    async with testmu.step('Type "not-an-email" into "Enter email"', instruction_id='72b2227f-4027-4f0e-98e3-2fe462c19f0e'):
        element_0 = page.locator("internal:role=textbox[name=\"Enter email\"i]")
        
        await testmu.fill(element_0, "not-an-email")
    
    async with testmu.step('Type "Password123!" into "Enter password"', instruction_id='a9319e31-8f3b-4a01-baa4-84427861d93e'):
        element_1 = page.locator("internal:role=textbox[name=\"Enter password\"i]")
        
        await testmu.fill(element_1, "Password123!")
    
    async with testmu.step('Waiting 200 ms after filling the sign-up form', instruction_id='860f4718-2b15-4cfe-b765-0e57048453e2'):
        await page.wait_for_timeout(200)
    
    async with testmu.step('Checking whether the Sign up button is enabled'):
        set_var('sign_up_button_enabled', await testmu.textual_analyzer(page, wrapped_js="(els) => {\n  const __m = {11: 0};\n  const el = (i) => els[__m[i]];\n  const __v = (el(11).matches(':enabled'));\n  return (typeof __v === 'boolean' ? String(__v) : __v);\n}", locators=['internal:role=button[name="Sign up"s]'], query='whether the Sign up button in the signup form is enabled', expected_value='false', needs_unit_conversion=False, operator='equals', transforms=[], condition='the sign up button stays disabled'))
    
    async with testmu.step('Assertion check', instruction_id='e6239391-862c-494c-8215-3cef87d8d525'):
        await testmu.verify_assertion(page, 'Assertion check', {'operator': ['equals'], 'assertion_operands': [], 'left_operand': None, 'right_operand': None, 'operands': [], 'sub_results': [{'description': 'the sign up button stays disabled', 'passed': True, 'operator': 'equals', 'transforms': [], 'json_path': None, 'expected': 'false', 'extracted_value': '{{sign_up_button_enabled}}', 'store_key': 'sign_up_button_enabled', 'variable_refs': {'{{sign_up_button_enabled}}': 'false'}}], 'sub_checks': [{'description': 'the sign up button stays disabled', 'store_key': 'sign_up_button_enabled', 'expected_value': 'false', 'extracted_value': '{{sign_up_button_enabled}}', 'operator': 'equals', 'transforms': []}], 'composite_operator': 'and', 'claim': 'the sign up button stays disabled'})


if __name__ == "__main__":
    testmu.run(test)