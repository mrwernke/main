# Wernke's Math Resources

This repository is the home for the whole site: the main homepage, a growing
collection of math applets, and the SAT Math Prep app (development currently
paused) as subdirectories.

## Projects

- `main-site/` - Wernke's Math Resources homepage: four unit dropdowns listing skills, with applet links where available.
- `math-applets/domain-range-helper/` - first math applet, under development.
- `math-applets/absolute-value-graphing/` - guided absolute-value graphing lab.
- `math-applets/quadratic-graphing/` - quadratic graphing lab with standard, factored, and vertex form practice.
- `math-applets/quadratic-from-graph/` - write all three quadratic forms from a marked graph, with box-method multiplication.
- `math-applets/quadratic-factoring/` - factor monic quadratic expressions using a live multiplication box.
- `math-applets/quadratic-convert/` - convert standard-form quadratics to factored or vertex form.
- `math-applets/quadratic-discriminant/` - identify the number and type of quadratic solutions using the discriminant.
- `math-applets/quadratic-formula/` - solve quadratic equations with the quadratic formula, simplifying radicals and fractions step by step.
- `math-applets/quadratic-graph-solutions/` - identify x-intercepts and the number of real and complex solutions from a quadratic graph.
- `math-applets/quadratic-method-choice/` - choose an efficient method for solving a quadratic equation.
- `math-applets/quadratic-completing-square/` - solve quadratic equations by completing the square.
- `math-applets/quadratic-square-root/` - solve vertex-form quadratic equations using the square root method.
- `math-applets/quadratic-extrema/` - find real-world quadratic maximum and minimum values from standard, vertex, and factored forms.
- `math-applets/quadratic-real-world-solutions/` - solve real-world quadratic equations with the quadratic formula and choose contextually valid roots.
- `math-applets/quadratic-story-sketch/` - sketch a quadratic from real-world context using the y-intercept, opening direction, and vertex position.
- `math-applets/quadratic-modeling/` - build real-world quadratic models from vertices, intercepts, and points.
- `math-applets/quadratic-systems/` - solve systems containing a quadratic function by setting expressions equal and factoring.
- `math-applets/polynomial-standard-graphing/` - graph standard-form polynomials using features, a table, and plotted points.
- `math-applets/polynomial-context-graphs/` - analyze polynomial graphs in nine real-world situations (P13–P16).
- `math-applets/polynomial-long-division/` - guided polynomial long division with six examples.
- `math-applets/polynomial-synthetic-division/` - guided synthetic division with seven examples.
- `math-applets/polynomial-skill-checks/` - independent P9 and P10 division checks and tracker integration.
- `math-applets/polynomial-given-factor/` - factor and solve using a given factor, root, zero, or x-intercept.
- `math-applets/polynomial-rational-roots/` - find possible rational roots, test them, and solve.
- `math-applets/absolute-value-equations/` - guided and independent practice solving a|bx + c| + d = e equations.
- `math-applets/absolute-value-features/` - identify key characteristics of absolute value graphs.
- `math-applets/quadratic-features/` - the same characteristics lab for quadratic graphs.
- `math-applets/function-transformations/` - identify transformations of a parent function f(x).
- `math-applets/absolute-value-transformations/` - the same transformations lab for |x|.
- `math-applets/quadratic-transformations/` - the same transformations lab for x².
- `sat-math-prep/` - SAT Math Prep application and its standalone Vite project (development paused).

## Math applets

The applets are standalone static sites; no build step is required.
To preview the directory and applets together, serve the repository root with a
static HTTP server and open `main-site/` or `math-applets/quadratic-graphing/`.
Every applet page loads `math-applets/back-navigation.js` for its nearby-applet
header links. When adding an applet, register its code, title, path, and position
in the appropriate unit list in that file; the shared header then shows up to
two previous and two next applets on every page.

The P1 applet guides students through degree, leading coefficient, end behavior,
and y-intercept. General side arrows illustrate end behavior; students plot the
y-intercept, then build a nine-row table outward from zero using direct or
synthetic substitution. They plot their values and select intervals to reveal
the curve; the vertical scale adjusts as larger values are calculated and
returns to a root-focused view after sketching. The
examples have the maximum number of turns and cover real, non-real complex,
and double-root solution patterns. After graphing, students count distinct real
and non-real complex solutions.

```bash
node --test math-applets/polynomial-standard-graphing/model.test.mjs
```

The combined P13–P16 applet uses nine contextual polynomial graphs, including
higher-degree examples with negative outputs, multiple intercepts, and double
and triple roots. Each has
a unique absolute maximum and minimum, and no x-intercept at time zero. Students
count, find, and interpret intercepts. For each global or local extremum, they
decide whether it exists and enter ordered pairs; local extrema also require a
count. Endpoints can be local or global extrema, but global extrema are not
counted as local in this applet. They then explore how a quantity is changing
and write domain and range as compound inequalities. Marked coordinates in some
graphs are rounded to the nearest tenth. For minimum degree and leading sign,
the applet explicitly gives an assumed end behavior: a finite contextual
segment alone does not determine the polynomial's degree or leading coefficient.

```bash
node --test math-applets/polynomial-context-graphs/model.test.mjs
```

The P9 long-division applet places answer blanks in the division work as
students divide leading terms, multiply, subtract, and bring down the next term.
Six examples use linear and quadratic divisors; quadratic-divisor subtraction
steps remind students to include all remaining terms. The summary shows the
original division equal to the quotient, plus the remainder over the divisor
when needed.

```bash
node --test math-applets/polynomial-long-division/model.test.mjs
```

The P10 synthetic-division applet uses seven linear-divisor examples, including
the two reference problems. Students first enter the dividend's coefficients in
the setup, including zeros for missing powers. They then find the synthetic
number, bring down the leading coefficient, and enter each product and sum in
the aligned work. The last two examples use non-monic divisors and fractional
synthetic numbers, with integer products; a reminder beneath the work tells
students to divide the unboxed coefficients by the divisor's leading coefficient,
leaving the remainder unchanged. A
preset box marks where the final remainder belongs. After entering the quotient
and remainder, students decide whether the divisor is a factor.
The summary shows the quotient and remainder and the original division equal
to the answer, with a remainder over the divisor when needed.

```bash
node --test math-applets/polynomial-synthetic-division/model.test.mjs
```

The P2–P16 skill checks score on submission. P2–P4 each draw from four problems
and mirror their practice questions. P2 scores the answer fields, plotted
intercepts, and the direction choices for both ends and each turn between zeros.
P5 draws from four graphs and asks
for the number of turns, least degree, and counts of real and non-real complex
zeros. Each answer is worth one quarter of the P5 score. P6 and P7 each draw from five
cubics and ask for the factored form with a, the value of a, the degree, and
the standard form coefficients. P6 gives a graph with a labeled point, and
P7 gives the roots and a point in the problem statement. P8 has four sets of three problems,
with one GCF, one grouping, and one quadratic form problem per set. The order
is shuffled when the attempt starts. P9–P12 each draw one of five problems per
attempt. P13–P16 are four separate graph
checks that share three new contexts and score only the answers. Each skill on that browser draws unused
problems until the student has submitted every problem in the set. Then all
problems become available for a new cycle. P11's process score covers the first synthetic division, the
second division if selected, the final factorization, and the root count.
Students can continue with a second
synthetic division using their first quotient, or go directly to the final factor
count and fill in one box per factor. The root count opens one box per root.
P12 follows the same factoring and solving sequence and includes a graded list
of possible rational roots before the first division.
Its final score covers the distinct solutions and the counts of real and
non-real solutions. Process and final answers each contribute half of the score.
Correct follow-through in division earns credit. The timer starts when the check starts and includes time away
or after a reload. Student information, unfinished work, and attempt history
are saved in the browser. The browser's existing `wmr_uid` connects submitted
scores to traffic-log entries; clearing browser storage or switching browsers
loses the local identity and history. This is not a student login, and the
client-side scores and device ID are not tamper-proof.

The existing personal-account traffic logger remains unchanged. Practice and
check records use a separate school-owned spreadsheet and write-only web app,
configured through `CHECKS_SCRIPT_URL` in `math-applets/site-tracker.js`.

Practice records contain a browser ID, skill and completed-example ID, not a
student's name or period. Only the first check asks for those; once
a check is submitted, the dashboard matches earlier and later practice by ID.
The dashboard's **All users** view includes IDs seen in the school check or
practice records, including unnamed browsers. Visits stored only in the
separate personal tracker are not included. Different browsers or clearing
storage create different IDs; a teacher can manually merge them in the
dashboard and separate them again if needed. Merged practice uses distinct
examples across all linked browsers, while check attempts and time are added.
Teachers can correct a name or period for a browser group. These changes are
stored in a `Student Roster` tab and do not alter original submissions or the
identity shown on a student's own browser; later submissions still use the
teacher's correction in the dashboard. Separating a browser restores its
pre-merge teacher correction or its own most recent check, if any.
Check time is elapsed wall time. Practice events are queued locally and
retried on later practice visits if sending fails. The dashboard counts each
different preset example once per browser and skill; custom problems and older
records without an example ID are not counted. FT3 is an explorer without a
completion check, so its count is unavailable. Shared P13–P16 practice is
attributed to each of those four skills.

### School tracker and private dashboard setup

Use **two separate Apps Script projects** so that the student-facing web app
can never read the dashboard. Do not deploy the dashboard project with public
access. Restrict the spreadsheet itself to authorized school accounts.

1. Create a school-owned spreadsheet. Make a tab named `Visits` with the
   columns Timestamp, User ID, Canvas Username, Device, Browser, Canvas, Page,
   Visit Count, and Referrer, in that order. The existing personal visit logger
   can stay separate; this tab is required by the compatible collector.
2. In the school spreadsheet, choose **Extensions > Apps Script**. Replace the
   project code with `math-applets/polynomial-skill-checks/tracker-apps-script.gs`,
   set `SCHOOL_SHEET_ID` to the ID from the spreadsheet URL and
   `VISITS_SHEET_NAME` to `Visits`, save, and deploy a **web app** executing
   as yourself with access **Anyone**, if school policy permits. This public
   deployment accepts writes but has no endpoint for reading records. The
   first submissions create `Skill Checks` and `Practice Activity` tabs.
   To collect newly added checks, update the existing public collector deployment
   to a new version of this script using the same deployment URL.
3. Create a **separate** Apps Script project for the private reader. Copy
   `grades/school-dashboard-apps-script.gs` into it, set `SCHOOL_SHEET_ID` to
   the ID from the school spreadsheet URL. The published GitHub Pages and
   local preview origins are already listed in `ALLOWED_ORIGINS`; add any other
   site's exact origin without a trailing slash or path. Deploy
   this project as a web app executing as yourself, with access **Only myself**.
   Keep its popup open while making roster changes; the private project now
   needs permission to write the `Student Roster` tab.
4. Set only `CHECKS_SCRIPT_URL` in `math-applets/site-tracker.js` to the
   **public collector** deployment's `/exec` URL, leaving the existing
   `SCRIPT_URL` unchanged. Republish the site. In the grades area, open **Skill
   practice and checks**; its private reader URL is prefilled. Sign in with the
   school account and allow popups.
5. Test using synthetic data and a signed-out student browser: practice an
   example, submit a check on the same browser, and verify both records appear
   in the school Sheet and the private dashboard. Confirm that a signed-out
   browser cannot access the private deployment. School policies or filters
   may prevent anonymous submissions; do not assume recording works until
   this test succeeds.

Check attempts not yet sent show as waiting on the student's browser and retry
when the page reopens, when the browser comes online, or on **Retry saving**.
History remains local, not retrieved from Sheets. Student submissions are not
authenticated, and client-side scores and browser IDs can be forged. The
grades page's passcode overlay does not secure data; Google account access to
the private reader and spreadsheet is the security boundary.

```bash
node --test math-applets/polynomial-skill-checks/*.test.mjs
node --test grades/skill-dashboard-model.test.mjs grades/school-dashboard-apps-script.test.mjs
```

The P11 applet has ten examples with the given factor, root, zero, or
x-intercept displayed alongside the equation. Students use synthetic division,
write their factoring and solving steps beneath the division work while
following prompts on the right, and decide whether the quotient
factors further. Three quotients factor as quadratics, two use grouping followed
by a difference of squares, three are solved with square roots, and two use
quadratic form. Optional
P8-style factoring boxes and grouping displays appear beside the relevant
steps. Optional square-root help checks isolation and both roots separately
for each applicable factor before students enter all solutions. When help is
closed, the written work can use the full practice width.
Students set factors equal to zero, find all solutions, and count real and
imaginary complex solutions.

```bash
node --test math-applets/polynomial-given-factor/model.test.mjs
```

The P12 applet has 22 cubic and quartic examples with rational, irrational,
and non-real complex solutions, including repeated roots. Students list factors of
the constant and, for non-monic polynomials, the leading coefficient; they
combine these into possible rational roots, enter the coefficients once, and
test any candidate with guided synthetic division. Failed trials remain listed
when another candidate is tested, and students can abandon a non-root early.
Checks for numbers in the division work appear below it; the early-skip and
remainder Yes/No buttons appear beside their prompts.
After finding a root and writing the factored form, students may continue
synthetic division directly from the unadjusted bottom row while rational roots
remain. Yes/No buttons offer continued division and check whether the remaining
factor factors further. After each successful division, students write the
updated factors; they can then continue dividing or factor the remaining
quotient. Once the remaining quotient is linear, they proceed directly to
solving, so cubics need at most two divisions and quartics at most three. When
no rational roots remain in a higher-degree quotient, students are directed to
use a different method.
Their written factoring work remains below the division. Repeated factors are
shown with exponents, and double roots are identified and counted once in the
final solution list and counts.
Successful trials continue into factoring, solving, and counting real and
imaginary complex solutions, with optional factoring and square-root help.
Examples 17, 21, and 22 lead to quadratics with nonzero linear terms and offer
the Q14 quadratic-formula work below the solution entry, starting with
coefficient substitution.

```bash
node --test math-applets/polynomial-rational-roots/model.test.mjs
```

The P8 polynomial factoring applet separates factor practice from factor-and-solve
practice. Factor practice starts with three GCF examples: students identify the
GCF, see each term divided by it, and enter the entire resulting expression
inside one set of parentheses. Seven examples continue by entering each complete
factor of the remaining quadratic, including a difference of squares and a
repeated factor displayed with an exponent; the final example also practices a
cubic GCF. An optional Q15-style box opens below the factoring step and checks
the product and sum as students enter its two integers. Factor-and-solve
practice has five examples each for GCF, grouping, and quadratic form, plus
four mixed examples combining a GCF with grouping or quadratic form. It uses
the same factoring steps, asks students to set each distinct
factor equal to zero, then asks for all distinct zeros. Grouping and
quadratic-form examples include complex zeros. Equivalent
radical forms such as `sqrt(1/2)` and `sqrt(2)/2` are accepted;
mixed practice asks which method to use at each factoring stage and displays
the expression remaining after the GCF beside the second method's steps.

Factor Only also includes eight grouping examples. Students color and group
the terms, identify both GCFs, divide each group, and factor out the shared
binomial. The quadratic factor comes first and remains first if factored
further. The last four continue by factoring a difference of squares, with
the same optional box helper.

Quadratic Form practice has ten quartics in x²: five monic, four with prime
leading coefficients, and one with leading coefficient 6. The first factoring
step automatically shows a box using x⁴ and x² terms; it accepts x²-coefficients
for non-monic examples.
Examples 4, 5, 9, and 10 continue factoring one or both quadratic factors,
with a separate optional box beside each additional factoring step. When both
factors need further factoring, the student's left-to-right order is preserved.

```bash
node --test math-applets/polynomial-factoring/model.test.mjs
```

The Q17 completing-the-square solver starts with three monic equations and one
extended equation with a leading coefficient of 2. Students move the constant,
complete the box, add the square to both sides, simplify, take both square
roots, and solve for both values of x. The initial examples all have real,
rational solutions.

The Q16 square-root solver starts with equations in vertex form. Students choose
whether to add or subtract the k-value, then divide by an integer leading
coefficient or multiply by its reciprocal when it is fractional. The set has
five examples with integer solutions, three examples each with unsimplified real
radicals, simplified real radicals, unsimplified complex radicals, simplified
complex radicals, and one real solution. Its six fractional-a examples come last.

The Q18 modeling applet has ten mixed-order scenarios covering five information
combinations: a vertex and another point, a vertex and an x-intercept, a vertex
and a y-intercept, two x-intercepts and a y-intercept, or two x-intercepts and
another point. The example list does not label the combinations. Students first
identify whether the key information is a vertex or both x-intercepts, then
choose vertex or factored form. They enter the key coordinates, substitute them
into the form, identify and substitute the remaining information to solve for
a, and write the finished function.

The Q9 extrema applet has ten real-world scenarios, including four vertical-
motion models. Across the set, there are six standard-form functions, two
vertex-form functions, and two factored-form functions. Students identify a
maximum or minimum from the sign of a, then find the vertex using -b/(2a), the
average of the x-intercepts, or the (h, k) values in vertex form. They finish
by stating the extremum value and its x-coordinate.

The Q10 real-world solutions applet has eight mixed-order problems, five of
them vertical-motion scenarios. All have two real mathematical roots that are
not neat integers. Students choose the quadratic formula, substitute signed
coefficients, calculate the discriminant, round its square root to four decimal
places, and calculate both roots rounded to two decimal places. They finish by
entering only the solution or solutions that make sense in the story, such as
discarding a negative time or side length.

The Q8 story-sketch applet has twelve context problems. Students identify the
y-intercept sign, whether the parabola opens up or down, and whether its vertex
is above, on, or below the x-axis. They then choose the matching sketch from
four graph cards. The cards use schematic axes and randomly ordered distractors.

The quadratic lab uses eight functions in each form. All have integer
coefficients, vertices, and plotted table points; factored form keeps integer
roots. Vertex options 3 and 5 are swapped from the original order, and its
appended options 6-8 have irrational x-intercepts through vertical shifts.
Standard and factored forms preserve their first six options and append two.
Switching form or function starts a fresh
practice attempt. The lab also accepts a `?form=standard|factored|vertex` query
parameter to preselect a form on load (used by the skill links on the main site). Standard and vertex forms use a five-row table; factored form
uses the vertex, roots, and the a-value to plot five points. When both roots
are already one unit from the vertex (factored options 3 and 5), only those
three distinct points are required; the extra a-value question is skipped.
All forms finish
with domain/range, extrema, y-intercept, and end behavior (question 8).
On desktop, standard and vertex forms keep the starting questions in the left column,
with the table on the right and the graph below it; smaller screens stack the
steps. Factored form places its opening questions on the left and the graph
on the right, with a stacked fraction for averaging the roots. Its a-value
directions specify the number of units up (positive a) or down (negative a).
Points are plotted by clicking the coordinate plane. The y-intercept
is entered as `(0, y)`, and completing a practice attempt triggers the same
confetti animation as the absolute-value lab.

Run the quadratic model tests with:

```bash
node --test math-applets/quadratic-graphing/model.test.mjs
```

The equation-from-a-graph lab uses eight integer-root graphs. Each marks the
vertex, points one unit to either side, and both x- and y-intercepts. Coincident
points share a marker. The larger graph has no visible point labels or coordinate
list; students read the grid. A screen-reader description retains point details.
Incorrect a-values reveal a vertical arrow from the vertex by signed a and a
one-unit horizontal arrow to the neighboring point. Students enter vertex form, factored
form, three box-method products, combined terms inside parentheses, and finally
standard form after distributing a. Root order can be reversed; the box uses
the student's accepted factor order, displayed with simplified plus/minus signs
above the box. Linear box products accept terms such as
`-2x`, `x`, `-x`, or `0`; equation blanks take signed numeric coefficients.
Completing the lab shows confetti and a summary labeled Vertex Form, Factored
Form, and Standard Form. Starting another graph clears the celebration.
The lab reuses the quadratic grapher's model and base stylesheet, so both
applets must be served together.

```bash
node --test math-applets/quadratic-from-graph/model.test.mjs
```

The box-method factoring lab has two problem types: twenty expressions with
`a = 1` and sixteen with `a = 2–9` (two per leading coefficient).
The `a = 1` practice begins with
`x² - 5x - 14`. Students enter signed integers in the top and left blanks.
Difference-of-squares practice includes `x² - 9`, `x² - 16`, `x² - 25`,
`x² - 36`, `x² - 49`, and `x² - 100`; the center circle shows `0x` so the opposite
linear terms must cancel.
Regular quadratics are mixed among these examples, with constants ranging from
-100 to 100 and two zero-constant problems: `x² + 5x` and `x² - 6x`.
Constants in the 50-70 range include 56, -60, and 63.
The off-diagonal products update as they type. The bottom-right constant and
central middle-term circle independently turn green with a check or red with
an X for the product and sum conditions. Both conditions must match to unlock
two complete-factor inputs inside parentheses. Students type factors such as
`x+3` and `x-4` (or `x` for a zero constant), then submit. Only a correct
submission reveals the factored expression, confetti, and Next Example button.
Changing either box input clears the final answer. Reversed factor order, repeated factors,
zero constants, and a zero middle term are supported. Blank or invalid inputs
do not receive a correct/incorrect result. This applet also requires the
quadratic grapher's shared stylesheet, number parser, and confetti module.
For `a = 2–9`, students also enter positive integer coefficients on the row
and column x labels. The upper-left leading term gets its own product check as soon as both
x-coefficients are entered, without waiting for the constants. All four box
cells are square; the center circle's diameter is 90% of a cell's height.
The middle-term check adds the cross products, not just the constants.
All three conditions must match before students submit complete factors such
as `2x-5` and `3x+4`. Changing any box input clears the final answer;
switching problem type resets the example and all progress.

```bash
node --test math-applets/quadratic-factoring/model.test.mjs
```

The Q7 conversion applet lets students choose factored form or vertex form.
Factored-form practice uses its own set of twenty problems: fifteen monic
quadratics followed by five non-monic extended problems. The first ten have
integer roots and integer vertices, including three with a zero middle term.
Students use the Q15 box method, write complete factors after `f(x) =`, and for
a non-monic factor divide out its x-coefficient in a separate step, using a
simplified fraction when the result does not terminate. Vertex-form practice
offers a manual vertex calculation using `x = -b/(2a)`, followed by
substitution to find the y-coordinate and the resulting vertex form. It also
guides students through completing the square with a box, adding the corner
value to both sides, simplifying, and entering the final vertex form.

The absolute value equation solver walks through three guided problems of the
form `a|bx + c| + d = e`; only the third uses a b-value other than 1, and every
problem has two distinct integer solutions. Students pick the correct next step
from multiple-choice questions (undo the constant, divide by a, then write two
equations equal to +m and −m) and the matching algebra appears below the
equation after each correct choice — the constant subtraction lines up under both
sides and the division appears as stacked fractions. The lab finishes with an
`x =` blank under each branch equation; both correct answers fire the shared
confetti. A dropdown on the equation card jumps among Guided Problems 1–3 and
Practice 1–3; the practice set gives no hints and accepts both solutions in
either order, and finishing the third guided problem offers a
try-on-your-own button. The applet reuses the quadratic grapher's stylesheet
and confetti module, so both applets must be served together.

```bash
node --test math-applets/absolute-value-equations/model.test.mjs
```

The characteristics labs (absolute value and quadratic) share one codebase in
`math-applets/absolute-value-features/`; the quadratic page sets
`data-family="quadratic"` and reuses the stylesheet, app, and model from the
absolute value folder. Each lab offers five graphs of `y = a·g(x − h) + k` with
integer vertex and intercepts, including one example with the vertex on the
x-axis and one with no x-intercepts. Eight questions appear one at a time as
each is answered: domain true/false, range with a four-way inequality dropdown
(>, ≥, <, ≤), line of symmetry, vertex, max/min extremum sentence,
x-intercepts, y-intercept, and the graphers' end-behavior selects. A correct
answer keeps the entered result visible but removes the check button and
feedback. When a graph has fewer than two x-intercepts, the x-intercept
question first asks for the count — zero ends with "Correct, there are none."
and one reveals a single ordered-pair blank. Completing all eight questions
fires the shared confetti.

```bash
node --test math-applets/absolute-value-features/model.test.mjs
```

The transformation labs (generic function, absolute value, and quadratic) share
one codebase in `math-applets/function-transformations/`; the other two pages
set `data-family` and reuse its stylesheet, app, and model. Each lab shows four
examples of `a·g(x − h) + k` mixing positive and negative values, with and
without reflections and dilations. Students first check all transformations
that apply from six options (horizontal/vertical reflect, dilate, and shift),
then describe each one: a vertical reflection is listed as a given, the
vertical dilation factor is typed, and the shifts use right/left and up/down
dropdowns with positive amounts. A correct description fires the shared
confetti with a Next Example button.

```bash
node --test math-applets/function-transformations/model.test.mjs
```

Q19 begins with algebraic systems solving. Eight guided problems mix one
quadratic with one linear function and pairs of quadratic functions. Students
set the expressions equal, move terms to standard form, factor with the Q15
box logic, solve for x, substitute to find y, and enter the ordered-pair
solutions. Most systems intersect twice; two are tangent and have one solution.

## SAT Math Prep

Development of the SAT Math Prep app is currently paused. It lives in
`sat-math-prep/` as a standalone subproject; run it locally from its directory:

```bash
cd sat-math-prep
npm install
npm run dev
```

GitHub Pages assembles the main site, math applets, and SAT Math Prep project
using `.github/workflows/deploy-pages.yml`. The site deploys from the
`mrwernke/main` repository, so everything is served under the `/main/` base
path with `main-site/index.html` at the root. The quadratic lab's HTML, CSS,
and JavaScript files are included in that deployment.
