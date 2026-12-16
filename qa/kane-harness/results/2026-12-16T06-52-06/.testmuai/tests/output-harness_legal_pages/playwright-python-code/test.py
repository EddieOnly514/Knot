import os
import testmu
from testmu import expect, var, set_var
from playwright.async_api import Page

testmu.configure(
    build="9da35eb5-6d58-4b5d-af15-fd32dfc18607",
    name="Verify Privacy and Terms Pages",
    tc_id="TC-93",
    network=os.getenv("NETWORK", "false").lower() == "true",
    variables={"privacy_policy_page_loaded": "true", "privacy_policy_heading_visible": "true", "terms_of_service_page_loaded": "true", "terms_of_service_heading_visible": "true"},
    auto_heal_version="AH2",
    default_action_timeout_ms=60000,
    default_navigation_timeout_ms=60000,
    kane_run_v4=True,
)

@testmu.test
async def test(page: Page):
    async with testmu.step('Navigate to https://www.knotride.com', instruction_id='121472c1-1f68-4807-ad6b-9b430993cf47'):
        await page.goto("https://www.knotride.com")
    
    async with testmu.step('Scroll into view: PRIMARY: Click the \'Privacy\' link in the footer; role=link; text="Privacy" | HINTS: container=footer', instruction_id='5cc52de2-fb07-4786-92b8-eb8a4f04580d'):
        element_0 = page.locator("internal:role=link[name=\"Privacy\"i]")
        await element_0.evaluate("el => el.scrollIntoView({block: 'center'})")
    
    async with testmu.step('Clicking the Privacy link in the footer', instruction_id='e2737a19-ab3a-4209-ac86-afe003bf8446'):
        _loc_1 = page.locator("internal:role=link[name=\"Privacy\"i]")
        
        await _loc_1.click()
    _condition_met = False
    _until_retries = 0
    while _until_retries < 10:
        print(f"[until-loop] iteration {_until_retries + 1}/10")
        async with testmu.step('Waiting for Privacy Policy heading to be visible', instruction_id='adac4f2f-06c0-4f97-b763-4327fdc1824d'):
            await page.wait_for_timeout(1000)
        await page.wait_for_timeout(500)
        if await testmu.check_until_condition(page, "the heading 'Privacy Policy' is visible"):
            _condition_met = True
            break
        _until_retries += 1
    set_var("__result__", {"condition_met": _condition_met, "retries": _until_retries + 1})
    
    async with testmu.step('Checking whether the privacy policy page is present'):
        set_var('privacy_policy_page_loaded', await testmu.textual_analyzer(page, wrapped_js="(els) => {\n  const __m = {3: 0};\n  const el = (i) => els[__m[i]];\n  const __v = (el(3).textContent.trim() === 'Privacy Policy');\n  return (typeof __v === 'boolean' ? String(__v) : __v);\n}", locators=['internal:role=heading[name="Privacy Policy"i]'], query='whether the Privacy Policy page is present in the main page content', expected_value='true', needs_unit_conversion=False, operator='equals', transforms=[], condition='a privacy policy page loads'))
    
    async with testmu.step('Checking whether the privacy policy heading is present'):
        set_var('privacy_policy_heading_visible', await testmu.textual_analyzer(page, wrapped_js="(els) => {\n  const __m = {3: 0};\n  const el = (i) => els[__m[i]];\n  const __v = (el(3).textContent.trim() === 'Privacy Policy' && !!(el(3).offsetWidth || el(3).offsetHeight || el(3).getClientRects().length));\n  return (typeof __v === 'boolean' ? String(__v) : __v);\n}", locators=['internal:role=heading[name="Privacy Policy"i]'], query='whether the Privacy Policy heading is visible at the top of the main page content', expected_value='true', needs_unit_conversion=False, operator='equals', transforms=[], condition='a privacy policy page heading is shown'))
    
    async with testmu.step('Assertion check', instruction_id='4a39008d-6151-4b24-8ec6-21682f862746'):
        await testmu.verify_assertion(page, 'Assertion check', {'operator': ['equals'], 'assertion_operands': [], 'left_operand': None, 'right_operand': None, 'operands': [], 'sub_results': [{'description': 'a privacy policy page loads', 'passed': True, 'operator': 'equals', 'transforms': [], 'json_path': None, 'expected': 'true', 'extracted_value': '{{privacy_policy_page_loaded}}', 'store_key': 'privacy_policy_page_loaded', 'variable_refs': {'{{privacy_policy_page_loaded}}': 'true'}}, {'description': 'a privacy policy page heading is shown', 'passed': True, 'operator': 'equals', 'transforms': [], 'json_path': None, 'expected': 'true', 'extracted_value': '{{privacy_policy_heading_visible}}', 'store_key': 'privacy_policy_heading_visible', 'variable_refs': {'{{privacy_policy_heading_visible}}': 'true'}}], 'sub_checks': [{'description': 'a privacy policy page loads', 'store_key': 'privacy_policy_page_loaded', 'expected_value': 'true', 'extracted_value': '{{privacy_policy_page_loaded}}', 'operator': 'equals', 'transforms': []}, {'description': 'a privacy policy page heading is shown', 'store_key': 'privacy_policy_heading_visible', 'expected_value': 'true', 'extracted_value': '{{privacy_policy_heading_visible}}', 'operator': 'equals', 'transforms': []}], 'composite_operator': 'and', 'claim': 'a privacy policy page loads with a heading'})
    
    async with testmu.step('Navigate back', instruction_id='da1cb0dc-9fd9-400c-9605-04305422c2ca'):
        await page.go_back()
    _condition_met = False
    _until_retries = 0
    while _until_retries < 10:
        print(f"[until-loop] iteration {_until_retries + 1}/10")
        async with testmu.step('Waiting for the footer Terms link to be visible', instruction_id='ca77e691-71cf-4bc4-a0ef-55497c6d2535'):
            await page.wait_for_timeout(1000)
        await page.wait_for_timeout(500)
        if await testmu.check_until_condition(page, "a link labeled 'Terms' is visible"):
            _condition_met = True
            break
        _until_retries += 1
    set_var("__result__", {"condition_met": _condition_met, "retries": _until_retries + 1})
    
    async with testmu.step('Clicking Terms in the footer', instruction_id='33ccbfc7-3ba2-4a6f-a1a9-8d64669f417c'):
        _loc_2 = page.locator("internal:role=link[name=\"Terms\"i]")
        
        await _loc_2.click()
    _condition_met = False
    _until_retries = 0
    while _until_retries < 10:
        print(f"[until-loop] iteration {_until_retries + 1}/10")
        async with testmu.step('Waiting for the Terms of Service heading to be visible', instruction_id='e781f53d-47f0-43a1-8807-d1833edcbb3a'):
            await page.wait_for_timeout(1000)
        await page.wait_for_timeout(500)
        if await testmu.check_until_condition(page, "the heading 'Terms of Service' is visible"):
            _condition_met = True
            break
        _until_retries += 1
    set_var("__result__", {"condition_met": _condition_met, "retries": _until_retries + 1})
    
    async with testmu.step('Checking whether the Terms of Service page is present'):
        set_var('terms_of_service_page_loaded', await testmu.textual_analyzer(page, wrapped_js="(els) => {\n  const __m = {2: 0};\n  const el = (i) => els[__m[i]];\n  const __v = (el(2).querySelector('h1')?.innerText.trim() === 'Terms of Service');\n  return (typeof __v === 'boolean' ? String(__v) : __v);\n}", locators=['internal:text="Terms of ServiceLast updated: Aug 6, 2026These Terms of Service (\\"Terms\\")"i'], query='whether the Terms of Service page is present in the main page content', expected_value='true', needs_unit_conversion=False, operator='equals', transforms=[], condition='a terms of service page loads'))
    
    async with testmu.step('Checking whether the Terms of Service heading is present'):
        set_var('terms_of_service_heading_visible', await testmu.textual_analyzer(page, wrapped_js="(els) => {\n  const __m = {3: 0};\n  const el = (i) => els[__m[i]];\n  const __v = (el(3).innerText.trim() === 'Terms of Service' && !!(el(3).offsetWidth || el(3).offsetHeight || el(3).getClientRects().length));\n  return (typeof __v === 'boolean' ? String(__v) : __v);\n}", locators=['internal:role=heading[name="Terms of Service"i]'], query='whether the Terms of Service heading is visible in the main page content', expected_value='true', needs_unit_conversion=False, operator='equals', transforms=[], condition='a terms of service page heading is shown'))
    
    async with testmu.step('Assertion check', instruction_id='5c9eba7a-3eb1-4ee9-af46-8b3334b2057b'):
        await testmu.verify_assertion(page, 'Assertion check', {'operator': ['equals'], 'assertion_operands': [], 'left_operand': None, 'right_operand': None, 'operands': [], 'sub_results': [{'description': 'a terms of service page loads', 'passed': True, 'operator': 'equals', 'transforms': [], 'json_path': None, 'expected': 'true', 'extracted_value': '{{terms_of_service_page_loaded}}', 'store_key': 'terms_of_service_page_loaded', 'variable_refs': {'{{terms_of_service_page_loaded}}': 'true'}}, {'description': 'a terms of service page heading is shown', 'passed': True, 'operator': 'equals', 'transforms': [], 'json_path': None, 'expected': 'true', 'extracted_value': '{{terms_of_service_heading_visible}}', 'store_key': 'terms_of_service_heading_visible', 'variable_refs': {'{{terms_of_service_heading_visible}}': 'true'}}], 'sub_checks': [{'description': 'a terms of service page loads', 'store_key': 'terms_of_service_page_loaded', 'expected_value': 'true', 'extracted_value': '{{terms_of_service_page_loaded}}', 'operator': 'equals', 'transforms': []}, {'description': 'a terms of service page heading is shown', 'store_key': 'terms_of_service_heading_visible', 'expected_value': 'true', 'extracted_value': '{{terms_of_service_heading_visible}}', 'operator': 'equals', 'transforms': []}], 'composite_operator': 'and', 'claim': 'a terms of service page loads with a heading'})


if __name__ == "__main__":
    testmu.run(test)