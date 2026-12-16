import os
import testmu
from testmu import expect, var, set_var
from playwright.async_api import Page

testmu.configure(
    build="ab543adf-89a3-4f1c-82cd-5239b80c1bae",
    name="Validate Waitlist Form Submission",
    tc_id="TC-91",
    network=os.getenv("NETWORK", "false").lower() == "true",
    variables={"waitlist_form_submitted_check": "false", "required_field_message": "true"},
    auto_heal_version="AH2",
    default_action_timeout_ms=60000,
    default_navigation_timeout_ms=60000,
    kane_run_v4=True,
)

@testmu.test
async def test(page: Page):
    async with testmu.step('Navigate to https://www.knotride.com/waitlist', instruction_id='fa27b21b-d8ba-4420-9c6c-376c07a79a3d'):
        await page.goto("https://www.knotride.com/waitlist")
    
    async with testmu.step('Clicking Join early access button to submit the waitlist form', instruction_id='272da404-f53b-4ba1-8e00-a80db0d00591'):
        _loc_1 = page.locator("internal:role=button[name=\"Join early access\"i]")
        
        await _loc_1.click()
    
    async with testmu.step('whether the waitlist form submission confirmation is visible on the page', instruction_id='19b03027-d5df-4731-aa8c-6186c729db56'):
        set_var('waitlist_form_submitted_check', await testmu.vision_query(page, "whether the waitlist form submission confirmation is visible on the page", ""))
    
    async with testmu.step('whether a required-field validation message is visible beside the Email field in the waitlist form', instruction_id='e55cc316-51a2-4ac3-b504-104db81d9011'):
        set_var('required_field_message', await testmu.vision_query(page, "whether a required-field validation message is visible beside the Email field in the waitlist form", ""))
    
    async with testmu.step('Assertion check', instruction_id='5597fbf6-844f-4da0-968e-3aabde38f1cd'):
        await testmu.verify_assertion(page, 'Assertion check', {'operator': ['equals'], 'assertion_operands': [], 'left_operand': None, 'right_operand': None, 'operands': [], 'sub_results': [{'description': 'the form is not submitted', 'passed': True, 'operator': 'equals', 'transforms': [], 'json_path': None, 'expected': 'false', 'extracted_value': '{{waitlist_form_submitted_check}}', 'store_key': 'waitlist_form_submitted_check', 'variable_refs': {'{{waitlist_form_submitted_check}}': 'false'}}, {'description': 'the user is told which field is required', 'passed': True, 'operator': 'equals', 'transforms': [], 'json_path': None, 'expected': 'true', 'extracted_value': '{{required_field_message}}', 'store_key': 'required_field_message', 'variable_refs': {'{{required_field_message}}': 'true'}}], 'sub_checks': [{'description': 'the form is not submitted', 'store_key': 'waitlist_form_submitted_check', 'expected_value': 'false', 'extracted_value': '{{waitlist_form_submitted_check}}', 'operator': 'equals', 'transforms': []}, {'description': 'the user is told which field is required', 'store_key': 'required_field_message', 'expected_value': 'true', 'extracted_value': '{{required_field_message}}', 'operator': 'equals', 'transforms': []}], 'composite_operator': 'and', 'claim': 'the form is not submitted and the user is told which field is required'})


if __name__ == "__main__":
    testmu.run(test)