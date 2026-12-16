import os
import testmu
from testmu import expect, var, set_var
from playwright.async_api import Page

testmu.configure(
    build="55dce1d2-6ed5-4f30-aa7e-97d9c7cd229d",
    name="Post a Ride Search and Sign-In Redirect",
    tc_id="TC-78",
    network=os.getenv("NETWORK", "false").lower() == "true",
    variables={"sign_in_option_present": "false", "sign_up_option_present": "true", "destination_url": "https://www.knotride.com/post-ride?from=UCLA&to=Los+Angeles+International+Airport"},
    auto_heal_version="AH2",
    default_action_timeout_ms=60000,
    default_navigation_timeout_ms=60000,
    kane_run_v4=True,
)

@testmu.test
async def test(page: Page):
    async with testmu.step('Navigate to https://www.knotride.com', instruction_id='c7af98b1-7cae-40a9-b2d8-c7293616ae45'):
        await page.goto("https://www.knotride.com")
    
    async with testmu.step('Typing Leaving from as UCLA', instruction_id='e713d3f1-4fc2-450c-8dc4-d055fb34b660'):
        element_0 = page.locator("internal:role=textbox[name=\"Leaving from\"i]")
        
        await testmu.fill(element_0, "UCLA")
    
    async with testmu.step('Typing LAX into the To field', instruction_id='dd6a67eb-f25a-4dbf-96ae-917a02c9d505'):
        element_1 = page.locator("internal:role=textbox[name=\"Going to\"i]")
        
        await testmu.fill(element_1, "LAX")
    
    async with testmu.step('PRIMARY: Complete the hero form with To: \'LAX\'; role=text; text="LAX" | HINTS: first autocomplete suggestion directly below the Going to textbox, with airport (LAX) and World Way address', instruction_id='5a3e97c8-a69d-4413-99c8-aa8770ac170e'):
        coords = await testmu.get_vision_coordinates(page, 'PRIMARY: Complete the hero form with To: \'LAX\'; role=text; text="LAX" | HINTS: first autocomplete suggestion directly below the Going to textbox, with airport (LAX) and World Way address', "click", 875, 698)
        await page.mouse.click(coords['x'], coords['y'])
        
    
    async with testmu.step('Clicking Post a ride', instruction_id='29a286e7-499a-4218-8729-c71a8d8cd005'):
        _loc_1 = page.locator("internal:role=button[name=\"Post a ride\"i]")
        
        await _loc_1.click()
    
    async with testmu.step('Waiting for the Post a ride page to load', instruction_id='c55f9f38-a5e2-4d4c-98e3-b71a0f824497'):
        await page.wait_for_timeout(1000)
    
    async with testmu.step('Checking whether a sign-in option is present'):
        set_var('sign_in_option_present', await testmu.textual_analyzer(page, wrapped_js="(els) => {\n  const __m = {5: 0};\n  const el = (i) => els[__m[i]];\n  const __v = (/\\bsign\\s*in\\b/i.test(el(5).innerText));\n  return (typeof __v === 'boolean' ? String(__v) : __v);\n}", locators=['form'], query='whether an option to sign in to finish posting the ride is present on the post-a-ride form', expected_value='true', needs_unit_conversion=False, operator='equals', transforms=[], condition='the page provides an option to sign in to finish posting the ride'))
    
    async with testmu.step('Checking whether a sign-up option is present'):
        set_var('sign_up_option_present', await testmu.textual_analyzer(page, wrapped_js="(els) => {\n  const __m = {5: 0};\n  const el = (i) => els[__m[i]];\n  const __v = (/\\b(sign\\s*up|create\\s+(a\\s+)?free\\s+account)\\b/i.test(el(5).innerText));\n  return (typeof __v === 'boolean' ? String(__v) : __v);\n}", locators=['form'], query='whether an option to sign up to finish posting the ride is present on the post-a-ride form', expected_value='true', needs_unit_conversion=False, operator='equals', transforms=[], condition='the page provides an option to sign up to finish posting the ride'))
    
    async with testmu.step('Saving the destination URL', instruction_id='a354c817-31c0-415b-a37f-ca64520d9c41'):
        set_var('destination_url', page.url)
    
    async with testmu.step('Assertion check', instruction_id='aca3b341-ff8c-443d-9a6b-b2fbe1c317f1'):
        await testmu.verify_assertion(page, 'Assertion check', {'operator': ['equals'], 'assertion_operands': [], 'left_operand': None, 'right_operand': None, 'operands': [], 'sub_results': [{'description': 'the page provides an option to sign in to finish posting the ride', 'passed': False, 'operator': 'equals', 'transforms': [], 'json_path': None, 'expected': 'true', 'extracted_value': '{{sign_in_option_present}}', 'store_key': 'sign_in_option_present', 'variable_refs': {'{{sign_in_option_present}}': 'false'}}, {'description': 'the page provides an option to sign up to finish posting the ride', 'passed': True, 'operator': 'equals', 'transforms': [], 'json_path': None, 'expected': 'true', 'extracted_value': '{{sign_up_option_present}}', 'store_key': 'sign_up_option_present', 'variable_refs': {'{{sign_up_option_present}}': 'true'}}], 'sub_checks': [{'description': 'the page provides an option to sign in to finish posting the ride', 'store_key': 'sign_in_option_present', 'expected_value': 'true', 'extracted_value': '{{sign_in_option_present}}', 'operator': 'equals', 'transforms': []}, {'description': 'the page provides an option to sign up to finish posting the ride', 'store_key': 'sign_up_option_present', 'expected_value': 'true', 'extracted_value': '{{sign_up_option_present}}', 'operator': 'equals', 'transforms': []}], 'composite_operator': 'or', 'claim': 'the user is taken to a page where they can sign in or sign up to finish posting the ride'})


if __name__ == "__main__":
    testmu.run(test)