# Code0 Development Experience

## Project

**CampusConnect -- College Event & Club Management System**

**AI development tool:** Code0 VS Code extension

Code0 was used as a development assistant during the CampusConnect MERN
assessment. It supported code review, architecture understanding,
validation analysis, and test-coverage review. The suggestions were
treated as recommendations and were checked against the actual project
code and application behaviour.

The activities below describe the Code0 review work completed during
this project. Code0 was used for analysis and review; it did not
independently implement or commit the final code changes.

## Code0 Development Activities

### 1. Backend Architecture and Security Review

**Task given to Code0**

Review the backend architecture, especially the Express routes, Mongoose
Event model, validation utilities, and error-handling middleware.
Identify potential bugs, security issues, missing validations, and
code-quality improvements. Do not modify files.

**How Code0 helped**

-   Helped examine how the backend routes, data model, validation
    functions, and error middleware work together.
-   Highlighted areas to review in request validation, route protection,
    and error handling.
-   Provided a structured list of possible improvements for further
    inspection.

**Independent verification**

-   Read the relevant backend files and compared the suggestions with
    the actual implementation.
-   Checked the admin authentication and protected-route flow.
-   Reviewed how event and registration data are returned by the API.

**Outcome**

Improved understanding of the backend architecture and identified
security, validation, and maintainability considerations. Any
implementation decisions were made and checked separately.

### 2. Frontend Functionality and UI Review

**Task given to Code0**

Review the React frontend structure and the main user workflows. Examine
component behaviour, API communication, state handling, form
interactions, and possible UI issues. Provide findings without making
changes to project files.

**How Code0 helped**

-   Supported a review of the Student Hub and admin workflows.
-   Helped identify areas to inspect around frontend state, API
    responses, and user feedback.
-   Provided suggestions for improving reliability and usability.

**Independent verification**

-   Inspected the React application and API helper code.
-   Ran the frontend and checked the main student and admin workflows.
-   Verified the production build after the final frontend changes.

**Outcome**

Gained a clearer understanding of the frontend-to-backend flow and
reviewed potential improvements to state handling, error feedback, and
usability. The frontend production build completed successfully.

### 3. Validation and Authentication Review

**Task given to Code0**

Review the consistency of frontend and backend event validation,
including event dates and statuses. Also review admin authentication and
authorization, including JWT handling and protected operations. Identify
edge cases and explain recommended improvements without editing files.

**How Code0 helped**

-   Helped compare validation rules across the frontend and backend.
-   Drew attention to date and status edge cases.
-   Supported review of the admin login and protected API operations.

**Independent verification**

-   Checked the corresponding frontend validation and backend validation
    utility.
-   Tested valid and invalid event dates and status combinations.
-   Checked admin login and the behaviour of protected operations.

**Outcome**

Reviewed the validation and authentication flow, identified edge cases
to consider, and verified the implemented behaviour through separate
application checks.

### 4. Backend Testing and Edge-Case Review

**Task given to Code0**

Review the backend validation tests and identify missing edge cases or
additional test scenarios. Explain what the existing tests cover and
suggest areas that may need further testing. Do not modify files.

**How Code0 helped**

-   Helped assess the scope of the existing backend test suite.
-   Suggested additional edge cases and areas for route-level and
    authentication testing.
-   Helped distinguish validation unit-test coverage from broader
    integration and end-to-end testing.

**Independent verification**

-   Reviewed the backend test files.
-   Ran `npm test` from the `server` directory after the final backend
    changes.
-   Confirmed the test output showed **20 tests passed and 0 failed**.

**Outcome**

The existing backend test suite passed all 20 tests. The review also
identified integration, authentication, and end-to-end testing as areas
for future expansion.

## Example Code0 Prompts

The following prompts are examples of the kind of focused, read-only
review requests used for this project:

1.  "Review the Express routes, Mongoose model, validation utilities,
    and error-handling middleware. Identify bugs and security concerns.
    Do not modify any files."
2.  "Review the React frontend workflows and API communication. Identify
    potential UI, state-management, and error-handling issues without
    changing files."
3.  "Compare frontend and backend event validation rules. Check date and
    status edge cases, and review admin JWT authentication and protected
    routes. Do not edit files."
4.  "Review the backend tests, explain their coverage, and suggest
    important missing edge cases. Do not modify the test files."

## Development and Verification Approach

Code0 was used as a supporting review tool, not as a substitute for
understanding or testing the application.

-   Reviewed suggestions before deciding whether they applied to the
    project.
-   Checked relevant source files rather than accepting recommendations
    automatically.
-   Verified application behaviour separately.
-   Ran the backend test suite and frontend production build after the
    final updates.
-   Used Git commits to record the project changes.

## Final Verification Results

  -----------------------------------------------------------------------
  Verification                        Result
  ----------------------------------- -----------------------------------
  Backend test suite                  20 passed, 0 failed

  Frontend production build           Successful

  Public event browsing and           Verified locally
  registration                        

  Admin login and protected           Verified locally
  management workflows                

  Public registration counts without  Implemented and build/tests passed
  exposing student details            
  -----------------------------------------------------------------------

**Note:** The results above describe the checks performed during
development. Automated integration and end-to-end tests remain future
improvements.
