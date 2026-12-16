import os
import testmu
from testmu import expect, var, set_var
from playwright.async_api import Page

testmu.configure(
    build="4798bfba-f87c-452b-a634-9731ae2ded18",
    name="Verify 'How It Works' Section Navigation",
    tc_id="TC-79",
    network=os.getenv("NETWORK", "false").lower() == "true",
    variables={"how_knot_works_steps_section": "true"},
    auto_heal_version="AH2",
    default_action_timeout_ms=60000,
    default_navigation_timeout_ms=60000,
    kane_run_v4=True,
)

@testmu.test
async def test(page: Page):
    async with testmu.step('Navigate to https://www.knotride.com', instruction_id='7c0704db-f269-4cda-a654-c8f4f5cb3917'):
        await page.goto("https://www.knotride.com")
    
    async with testmu.step('Clicking How it works in the top navigation', instruction_id='88816781-5f7f-4056-a612-df4b79bc5af7'):
        _loc_1 = page.locator("internal:role=link[name=\"How it works\"i]")
        
        await _loc_1.click()
    
    async with testmu.step('Checking whether the How Knot Works steps section is present'):
        set_var('how_knot_works_steps_section', await testmu.textual_analyzer(page, wrapped_js="(els) => {\n  const __m = {62: 0};\n  const el = (i) => els[__m[i]];\n  const __v = (/\\bStep\\s*1\\b/i.test(el(62).innerText) && /Post a ride/i.test(el(62).innerText));\n  return (typeof __v === 'boolean' ? String(__v) : __v);\n}", locators=['div >> internal:has-text="1Step 1Post a rideEnter your"i >> nth=5'], query='whether a step explaining how Knot works is present in the How Knot Works section', expected_value='true', needs_unit_conversion=False, operator='equals', transforms=[], condition='a section that explains how Knot works in steps'))
    
    async with testmu.step('Assertion check', instruction_id='592357d7-c5ef-4630-b3ed-48f2d7b0c28a'):
        await testmu.verify_assertion(page, 'Assertion check', {'operator': ['equals'], 'assertion_operands': [], 'left_operand': None, 'right_operand': None, 'operands': [], 'sub_results': [{'description': 'a section that explains how Knot works in steps', 'passed': True, 'operator': 'equals', 'transforms': [], 'json_path': None, 'expected': 'true', 'extracted_value': '{{how_knot_works_steps_section}}', 'store_key': 'how_knot_works_steps_section', 'variable_refs': {'{{how_knot_works_steps_section}}': 'true'}}], 'sub_checks': [{'description': 'a section that explains how Knot works in steps', 'store_key': 'how_knot_works_steps_section', 'expected_value': 'true', 'extracted_value': '{{how_knot_works_steps_section}}', 'operator': 'equals', 'transforms': []}], 'composite_operator': 'and', 'claim': 'the page scrolls to a section that explains how Knot works in steps'})


if __name__ == "__main__":
    testmu.run(test)