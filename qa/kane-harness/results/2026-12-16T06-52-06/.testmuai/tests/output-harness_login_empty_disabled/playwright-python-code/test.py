import os
import testmu
from testmu import expect, var, set_var
from playwright.async_api import Page

testmu.configure(
    build="dab010fc-8e80-4819-8c2d-c29e637cd504",
    name="Verify Disabled Sign In Button",
    tc_id="TC-83",
    network=os.getenv("NETWORK", "false").lower() == "true",
    variables={"email_sign_in_button_enabled": "false"},
    auto_heal_version="AH2",
    default_action_timeout_ms=60000,
    default_navigation_timeout_ms=60000,
    kane_run_v4=True,
)

@testmu.test
async def test(page: Page):
    async with testmu.step('Navigate to https://www.knotride.com/login', instruction_id='62267630-2540-41a6-914b-2042de988875'):
        await page.goto("https://www.knotride.com/login")
    
    async with testmu.step('Checking whether the email Sign in button is enabled'):
        set_var('email_sign_in_button_enabled', await testmu.textual_analyzer(page, wrapped_js="(els) => {\n  const __m = {9: 0};\n  const el = (i) => els[__m[i]];\n  const __v = (el(9).matches(':enabled'));\n  return (typeof __v === 'boolean' ? String(__v) : __v);\n}", locators=['internal:role=button[name="Sign in"s]'], query="whether the email 'Sign in' button in the login form is enabled", expected_value='false', needs_unit_conversion=False, operator='equals', transforms=[], condition="the email 'Sign in' button is disabled"))
    
    async with testmu.step('Assertion check', instruction_id='9b9580ab-ccff-4fb3-ab85-025a90504afb'):
        await testmu.verify_assertion(page, 'Assertion check', {'operator': ['equals'], 'assertion_operands': [], 'left_operand': None, 'right_operand': None, 'operands': [], 'sub_results': [{'description': "the email 'Sign in' button is disabled", 'passed': True, 'operator': 'equals', 'transforms': [], 'json_path': None, 'expected': 'false', 'extracted_value': '{{email_sign_in_button_enabled}}', 'store_key': 'email_sign_in_button_enabled', 'variable_refs': {'{{email_sign_in_button_enabled}}': 'false'}}], 'sub_checks': [{'description': "the email 'Sign in' button is disabled", 'store_key': 'email_sign_in_button_enabled', 'expected_value': 'false', 'extracted_value': '{{email_sign_in_button_enabled}}', 'operator': 'equals', 'transforms': []}], 'composite_operator': 'and', 'claim': "the email 'Sign in' button is disabled"})


if __name__ == "__main__":
    testmu.run(test)