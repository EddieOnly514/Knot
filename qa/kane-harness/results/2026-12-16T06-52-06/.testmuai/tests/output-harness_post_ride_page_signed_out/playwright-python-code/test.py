import os
import testmu
from testmu import expect, var, set_var
from playwright.async_api import Page

testmu.configure(
    build="bf720ad2-0d30-4430-9c6e-fd1da09d1e1d",
    name="Flight Search and Sign-In Verification",
    tc_id="TC-92",
    network=os.getenv("NETWORK", "false").lower() == "true",
    variables={"sign_in_requested": "true", "sign_up_requested": "true", "submission_result": "Create your account"},
    auto_heal_version="AH2",
    default_action_timeout_ms=60000,
    default_navigation_timeout_ms=60000,
    kane_run_v4=True,
)

@testmu.test
async def test(page: Page):
    async with testmu.step('Navigate to https://www.knotride.com/post-ride', instruction_id='9ec835fd-d6e8-4ec3-ae0b-1caa9d248764'):
        await page.goto("https://www.knotride.com/post-ride")
    
    async with testmu.step('Typing UCLA into pickup location field', instruction_id='3bf884f1-57dd-4c45-a4e9-61372b1b1736'):
        element_0 = page.locator("internal:role=textbox[name=\"Where are you leaving from?\"i]")
        
        await testmu.fill(element_0, "UCLA")
    
    async with testmu.step('Typing your destination as LAX', instruction_id='8f056104-9bac-407e-8618-bd5ee7271c66'):
        element_1 = page.locator("internal:role=textbox[name=\"Where are you heading?\"i]")
        
        await testmu.fill(element_1, "LAX")
    
    async with testmu.step('PRIMARY: To \'LAX\' suggestion; role=option; text="LAX airport (LAX)" | HINTS: first suggestion below the Destination input; container=location autocomplete list', instruction_id='182c5349-4189-454c-933f-5214479006ad'):
        coords = await testmu.get_vision_coordinates(page, 'PRIMARY: To \'LAX\' suggestion; role=option; text="LAX airport (LAX)" | HINTS: first suggestion below the Destination input; container=location autocomplete list', "click", 952, 426)
        await page.mouse.click(coords['x'], coords['y'])
        
    
    async with testmu.step('Clicking Select date in the Post a ride form', instruction_id='93caea89-20dc-4aa7-8261-a953afc39b11'):
        _loc_1 = page.locator("internal:role=button[name=\"Select date\"i]")
        
        await _loc_1.click()
    
    async with testmu.step('Clicking December 17, 2026 in the date picker', instruction_id='60e50681-7c13-4c79-a496-14e0722859df'):
        _loc_2 = page.locator("internal:role=button[name=\"Thursday, December 17th,\"i]")
        
        await _loc_2.click()
    
    async with testmu.step('Clicking departure hour dropdown', instruction_id='d4f18e3a-a601-4f4d-8f5f-765090a0a1e3'):
        _loc_3 = page.locator("internal:role=combobox >> internal:has-text=\"Hr\"i")
        
        await _loc_3.click()
    
    async with testmu.step('Clicking departure time option 9', instruction_id='d2816978-bed0-4cf9-8827-9d3c2c6049d9'):
        _loc_4 = page.locator("internal:role=option[name=\"9\"i]")
        
        await _loc_4.click()
    
    async with testmu.step('Scroll into view: PRIMARY: submit the form; role=button; text="Post ride request" | HINTS: bottom of Post a ride form', instruction_id='07f3bd93-1c2d-4aee-b8f7-fe59f2392ed5'):
        element_2 = page.locator("internal:role=button[name=\"Post ride request\"i]")
        await element_2.evaluate("el => el.scrollIntoView({block: 'center'})")
    
    async with testmu.step('Clicking Post ride request button to submit the form', instruction_id='cacd0320-fd4e-402c-8c50-bdef4b2585c7'):
        _loc_5 = page.locator("internal:role=button[name=\"Post ride request\"i]")
        
        await _loc_5.click()
    _condition_met = False
    _until_retries = 0
    while _until_retries < 10:
        print(f"[until-loop] iteration {_until_retries + 1}/10")
        async with testmu.step('Waiting for the sign-up page to finish loading', instruction_id='1d20f717-742c-4501-a890-808a60c58656'):
            await page.wait_for_timeout(500)
        await page.wait_for_timeout(500)
        if await testmu.check_until_condition(page, 'the heading "Knot" is visible'):
            _condition_met = True
            break
        _until_retries += 1
    set_var("__result__", {"condition_met": _condition_met, "retries": _until_retries + 1})
    
    async with testmu.step('Checking whether a sign-in request is present'):
        set_var('sign_in_requested', await testmu.textual_analyzer(page, wrapped_js='(els) => {\n  const __m = {13: 0};\n  const el = (i) => els[__m[i]];\n  const __v = (el(13).innerText.includes(\'Already have an account?\') && !!el(13).querySelector(\'a[href*="/login"]\'));\n  return (typeof __v === \'boolean\' ? String(__v) : __v);\n}', locators=['internal:text="Already have an account? Log"i'], query='whether the request to log in for an existing account is present beneath the sign-up form', expected_value='true', needs_unit_conversion=False, operator='equals', transforms=[], condition='a signed-out user is asked to sign in to finish'))
    
    async with testmu.step('Checking whether a sign-up request is present'):
        set_var('sign_up_requested', await testmu.textual_analyzer(page, wrapped_js='(els) => {\n  const __m = {5: 0};\n  const el = (i) => els[__m[i]];\n  const __v = (el(5).querySelector(\'button[type="submit"]\')?.innerText.trim() === \'Sign up\');\n  return (typeof __v === \'boolean\' ? String(__v) : __v);\n}', locators=['form'], query='whether the Sign up submission request is present in the account creation form', expected_value='true', needs_unit_conversion=False, operator='equals', transforms=[], condition='a signed-out user is asked to sign up to finish'))
    
    async with testmu.step('Reading the displayed submission result'):
        set_var('submission_result', await testmu.textual_analyzer(page, wrapped_js="(els) => {\n  const __m = {4: 0};\n  const el = (i) => els[__m[i]];\n  const __v = (el(4).innerText.trim());\n  return (typeof __v === 'boolean' ? String(__v) : __v);\n}", locators=['internal:text="Create your account"i'], query='the account creation result heading displayed above the sign-up form', expected_value='', needs_unit_conversion=False, operator='equals', transforms=['strip'], condition='the result displayed after submitting the form is saved as {{submission_result}}'))
    
    async with testmu.step('Assertion check', instruction_id='4ad58c41-4e8b-4739-89e5-80292e2bc5f4'):
        await testmu.verify_assertion(page, 'Assertion check', {'operator': ['equals'], 'assertion_operands': [], 'left_operand': None, 'right_operand': None, 'operands': [], 'sub_results': [{'description': 'a signed-out user is asked to sign in to finish', 'passed': True, 'operator': 'equals', 'transforms': [], 'json_path': None, 'expected': 'true', 'extracted_value': '{{sign_in_requested}}', 'store_key': 'sign_in_requested', 'variable_refs': {'{{sign_in_requested}}': 'true'}}, {'description': 'a signed-out user is asked to sign up to finish', 'passed': True, 'operator': 'equals', 'transforms': [], 'json_path': None, 'expected': 'true', 'extracted_value': '{{sign_up_requested}}', 'store_key': 'sign_up_requested', 'variable_refs': {'{{sign_up_requested}}': 'true'}}], 'sub_checks': [{'description': 'a signed-out user is asked to sign in to finish', 'store_key': 'sign_in_requested', 'expected_value': 'true', 'extracted_value': '{{sign_in_requested}}', 'operator': 'equals', 'transforms': []}, {'description': 'a signed-out user is asked to sign up to finish', 'store_key': 'sign_up_requested', 'expected_value': 'true', 'extracted_value': '{{sign_up_requested}}', 'operator': 'equals', 'transforms': []}], 'composite_operator': 'or', 'claim': 'a signed-out user is asked to sign in or sign up to finish'})


if __name__ == "__main__":
    testmu.run(test)