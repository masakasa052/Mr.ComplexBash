# Mr.ComplexBash code manual

[Back to README](../README_EN.md)

[Basics](#basic) · [Complex expressions](#expr) · [Calculations](#calculate) · [Proofs](#prove) · [Assumptions](#assume) · [Code examples](CODE_EXAMPLES_EN.md)

[Constructions](#construction) · [Intersections and tangency](#cross) · [Proof commands](#goals) · [Directed angles](#angles) · [Using the editor](#screen)

<a id="basic"></a>

## Basics

Construct the points, lines and circles described in the problem. Then specify what to calculate or prove.

### Place points

Write one command per line. Define each object before using its name.

| Syntax | Meaning |
| --- | --- |
| `unit A B` | Place two distinct points A and B on the unit circle. |
| `M = midpoint A B` | Construct M, the midpoint of AB. Moving A or B also moves M. |
| `point P` | Place a free point P. |
| `# Note` | Everything from # to the end of the line is a comment. |

<a id="expr"></a>

## Write complex expressions

### Name an expression with let

| Syntax | Meaning |
| --- | --- |
| `let u = (A+B)/2` | Use u as shorthand for `(A+B)/2` in later expressions. This leaves the diagram unchanged. |
| `M = point u` | Place M at the complex coordinate u. In the example above, M is the midpoint of AB. |

### Operators and functions

| Syntax | Meaning |
| --- | --- |
| `B-A` | Point names stand for complex coordinates. B−A is the vector from A to B. |
| `i` | Lowercase i is the imaginary unit unless a point or variable named i has already been defined. A later declaration leaves earlier expressions unchanged. You cannot use i as the name in a `let` command. Uppercase I is a separate name. |
| `2`, `-3`, `1/2` | Use integers and fractions. Enter `0.5` as `1/2`. |
| `+`, `-`, `*`, `/`, `( )` | Arithmetic and parentheses. Write products explicitly, as in `2*A` or `A*B`. Divisors must be nonzero. |
| `A^2` | Powers take positive integer exponents. Write `1/A` for a reciprocal. The expression `-A^2` means `-(A^2)`. |
| `conj(A)` | Complex conjugate. |
| `abs2(A)` | The squared modulus of A, equal to `A*conj(A)`. |
| `re(A)`, `im(A)` | Real and imaginary parts. |
| `abs2(A-B)` | Squared length of AB. The functions `abs(z)` and `sqrt(z)` are unavailable. |

## Set calculation and proof goals

Use `calculate` to evaluate an expression and `prove` to check a claim. You can combine both commands in the same drawing, one per line.

<a id="calculate"></a>

### Evaluate an expression with calculate

Find a symbolic expression for a coordinate, a squared length, or another quantity. Mr.ComplexBash uses any equations you provide with `assume` to simplify the result. Some variables may remain even when the result is a constant.

| Syntax | Meaning |
| --- | --- |
| `calculate M` | Find the complex coordinate of midpoint M. If A and B have coordinates a and b, the result is `(a + b)/2`. |
| `calculate abs2(A-B)` | Find the squared length of AB. |

<a id="prove"></a>

### Check a claim with prove

Check a geometric property or an equation under the given conditions.

| Syntax | Meaning |
| --- | --- |
| `prove equal_length A M M B` | Check that the midpoint M is equidistant from A and B. Separate the four point names with spaces. |
| `prove abs2(M-A) = abs2(M-B)` | Check the same claim by comparing the squared lengths of AM and MB. |

<a id="assume"></a>

## Add assumptions (assume)

**Use a construction whenever possible.** The condition then holds as you move the points, and the solver has one less equation to process.

Use `assume` for conditions that are hard to express through a construction, such as a relation between two angles. The equation applies to all calculations and proofs. It does not move the points in the diagram.

Define the quantities first. Write each assumption on a separate line before the first calculation or proof.

| Syntax | Meaning |
| --- | --- |
| `let u = (C-B)/(A-B)` | The argument of u is the directed angle ABC. |
| `let v = (F-E)/(D-E)` | The argument of v is the directed angle DEF. |
| `assume im(u/v) = 0` | Assume the two directed angles are equal modulo 180°. The quotient u/v is real. |
| With `assume` | Use `prove f = g` or `prove real(f)`. Geometric proof commands, `!=` and `>` are unavailable. |

Here B must be distinct from both A and C, and E must be distinct from both D and F. The equation also holds when the directed angles differ by 180°. If the problem concerns ordinary angles, check the directions of the rays as well.

Check that the problem implies each assumption and that all the assumptions can hold at once. Never assume the claim you are trying to prove.

<a id="construction"></a>

## Construction commands

### Name objects

We recommend a single uppercase letter such as `A` for a point. To add a subscript, type an underscore followed by one or more letters or digits, as in `A_12` or `P_aux`. Avoid naming a point `AB`, since `AB` also denotes the line through A and B.

| Syntax | Meaning |
| --- | --- |
| `A_1`, `A2`, `A'` | Start with an ASCII letter. Use letters, digits and underscores, with optional trailing primes. Give each object a unique name. |
| `O_1` | The diagram shows the part after the underscore as a subscript. O1 and O_1 are distinct. Names are case-sensitive. |
| `AB` | Where a command expects a line, `AB` means the line through A and B. If the point names could be misread, name the line with `l = line A B`. In an expression, AB denotes neither a length nor a product. |
| `(ABC)` | The circle through three points. Separate names as in `(A B C)` or `(A1,B1,C1)` if needed. |

### Place points and define figures

| Syntax | Meaning |
| --- | --- |
| `unit A B C D` | Place any number of distinct points on the unit circle, starting with one. The order in which you list the points does not determine their order around the circle. |
| `triangle A B C` | Place three distinct points A, B and C on the unit circle and draw triangle ABC. No cyclic order is assumed. |
| `cyclic A B C D` | Place four distinct points on a circle and draw AB, BC, CD and DA. Add `order` to specify their cyclic order. |
| `order A B C D` | Specify the counterclockwise order of the free points on the reference circle. List at least three distinct points. |
| `unit (ABC)` | Use the circle through A, B and C as the unit circle. The three points must be known to be distinct. Mr.ComplexBash usually selects the reference circle automatically. |
| `point P` | Place a free point in the plane. It may coincide with other points. |
| `C = point A + B - O` | If O, A and B are noncollinear, OACB is a parallelogram. If O is the origin, use `C = point A + B`. |
| `P on AB` | Place P anywhere on line AB, including A, B and points beyond the segment. |
| `P on (ABC)` | Place P on the circle through A, B and C. For a circle named w, use `P on w`. |
| `unit D` | After `unit A B C`, add a distinct point D on the same circle. You cannot extend a `triangle` or `cyclic` declaration this way. |
| `D on (ABC)` | Place D on the circle, allowing it to coincide with A, B or C. |
| `unit w` | Choose the previously defined circle w as the reference circle. You can specify the reference circle only once. |

### Use variables as coordinates

| Syntax | Meaning |
| --- | --- |
| `var z` | Declare an arbitrary complex number, including zero and all real values. |
| `var_real t` | Declare an arbitrary real number, including zero and negative values. |
| `var_unit z` | Declare a complex variable of modulus 1. This leaves the diagram unchanged. Other variables may have the same value. |
| `var_real x y` | Separate variables of the same type with spaces. Variables are distinct from geometric points. |
| `A = point z` | Place A at complex coordinate z. Adjusting z in the diagram leaves the proof assumptions unchanged. |
| `B = point conj(z)` | Place B at the conjugate of z. For real z, A and B coincide. |
| `P = point A+t*(B-A)` | P coincides with A when t = 0 and with B when t = 1. If A and B are distinct, P lies between them for 0 < t < 1 and beyond the segment for t < 0 or t > 1. |

### Lines and points

| Syntax | Meaning |
| --- | --- |
| `l = line A B` | The line through A and B. |
| `m = parallel P AB` | The line through P parallel to AB. |
| `m = perp P AB` | The line through P perpendicular to AB. |
| `m = bisector_perp A B` | The perpendicular bisector of segment AB. |
| `X = meet l m` | The intersection of two lines. Parallel or coincident lines have no unique intersection. |
| `H = foot P AB` | The foot of the perpendicular from P to line AB. You can also write `H = foot P A B`. |
| `M = midpoint A B` | The midpoint of AB. |
| `P = divide A B 2 3` | Divide AB internally so the ratio of AP to PB is 2 to 3. Use two positive integers. |
| `P = divide_external A B 2 3` | Divide AB externally in the same ratio. In this example P lies beyond A. The two positive integers must differ. |

### Circles and triangles

| Syntax | Meaning |
| --- | --- |
| `w = circle A B C` | The circle through A, B and C. |
| `w = circle_center O P` | The circle centered at O through P. |
| `w = circle_diameter A B` | The circle with diameter AB. |
| `w = compass O A B` | The circle centered at O with radius equal to the length of AB. |
| `O = center w` | The center of circle w. |
| `l = tangent w P` | The tangent to w at P. P must already lie on the circle. |
| `l = radical_axis w v` | The radical axis consists of all points with equal powers with respect to w and v. The circles must have distinct centers but need not intersect. |
| `l = radical_axis P w` or `l = radical_axis w P` | Treat P as a circle of radius zero. For a circle w with center O and radius r, the radical axis consists of points X satisfying XP² = XO² − r². No point satisfies this equation if P = O. Supply P directly. |
| `l = polar w P` | The polar of P with respect to w. If P lies outside w, the polar joins the points where the two tangents from P touch w. P cannot be the center. |
| `P = pole w l` | The point whose polar with respect to w is l. The line must not pass through the center. |
| `O = circumcenter A B C` | The circumcenter of triangle ABC. |
| `H = orthocenter A B C` | The orthocenter of triangle ABC. |
| `G = centroid A B C` | The centroid of triangle ABC. |
| `I = inc A B C` | The incenter of triangle ABC. You can also write `I = incenter A B C`. |
| `J = excenter A B C` | The excenter opposite the first vertex A. Its excircle touches BC and the extensions of AB and AC. |
| `l = bisector_internal A B C` | The internal bisector of ∠ABC. The middle point B is the vertex. |
| `l = bisector_external A B C` | The external angle bisector at B. |
| `M = midpoint_arc B C A` | The midpoint of the arc BC that excludes A. All three points must be free points on the reference circle. |

### Transform points

| Syntax | Meaning |
| --- | --- |
| `Q = reflect P AB` | Reflect P across line AB. |
| `Q = reflect_point P O` | Reflect P about O so O is the midpoint of PQ. |
| `Q = translate P A B` | Translate P by the vector from A to B. |
| `Q = rotate P O 60` | Rotate P counterclockwise by 60° about O. Use `-60` for a clockwise turn. |
| `Q = dilate P O 3/2` | Dilate P by a factor of 3/2 about O. Use a nonzero integer or fraction as the scale factor. A negative factor puts Q on the opposite side of O from P. |
| `Q = similarity P O 2 60` | Dilate P by a factor of 2 about O, then rotate counterclockwise by 60° about O. |
| `Q = invert P w` | Invert P in the circle with center O and radius r. Q lies on ray OP and OP × OQ = r². P cannot be O. |
| `angle t` | Declare a free rotation angle t. You can reuse it in several rotations. |
| `Q = rotate P O -t` | Rotate P about O by the negative of the previously declared angle t. Numeric angles must be multiples of 30°. |

### Name lengths and ratios

| Syntax | Meaning |
| --- | --- |
| `d = distance A B` | The length of segment AB. |
| `k = distance_ratio A B C D` | The length of AB divided by that of CD. C and D must be distinct. |
| `k = similarity_ratio A B C X Y Z` | Check for a similarity that maps A, B and C to X, Y and Z, respectively. Find its scale factor, which equals XY divided by AB when A and B are distinct. The ratio is undefined if all three original points coincide. |
| `k = similarity_ratio_strict A B C X Y Z` | Require two nondegenerate triangles. The ordinary command also handles collinear triples and a scale factor of zero. |

<a id="cross"></a>

## Choose an intersection

| Syntax | Meaning |
| --- | --- |
| `X = meet AB CD` | The intersection of two distinct, nonparallel lines. |
| `Y = second c d X` | The intersection other than the known point X. Also works with a line and a circle. |
| `X = intersection c d left` | Look from the center of c toward the center of d. Choose the intersection on your left. Use `right` for the other one. Reversing the circle order swaps the sides. |
| `X Y = intersections c d left right` | X is on the left and Y on the right. Names and directions match in order. |
| `P Q = intersections AB c forward backward` | Moving along line AB in the direction from A to B, you encounter Q first and P second. |
| `P = intersection AB c forward` | Choose the second intersection in the direction from A to B. Reversing the direction swaps the two choices. |
| `T = intersection_unique AB c` | Use when there is exactly one intersection. For two circles, write `T = intersection_unique c d`. |
| `M = midpoint_chord AB c` | The midpoint of the segment joining the two intersections. For two circles, use `M = midpoint_chord c d`. |

![Facing B from A, the upper point X is on the left. Facing A from B, the lower point Y is on the left.](branch-order.svg)

### Tangency points and tangent lines

| Syntax | Meaning |
| --- | --- |
| `T U = contacts c P left right` | Look from the center of c toward the exterior point P. T is the point of tangency on the left and U the one on the right. |
| `T = contact c P left` | Construct only the left point of tangency. |
| `l = tangent_from c P right` | Construct the tangent through the right point of tangency. |
| `T = contact_unique c P` | Use when P lies on the circle and there is just one point of tangency. |
| `l = tangent_common c d external left` | Both centers lie on the same side of an external common tangent. Look from the center of c toward the center of d. Choose the side by **the point of tangency on c**. |
| `l = tangent_common c d internal right` | The centers lie on opposite sides of an internal common tangent. Use the same left/right convention. If there is only one tangent of the requested type, use `unique` for the direction. |

<a id="goals"></a>

## Proof commands

### Expressions

| Syntax | What it checks |
| --- | --- |
| `prove 2*M = A+B` | Equality of the two expressions. Write a single equals sign. |
| `prove real((P-A)/(B-A))` | Whether the ratio is real. For distinct A and B, this means P lies on line AB. |
| `prove A-B != 0` | A and B are distinct. |
| `prove abs2(A-B) > 0` | The expression is real and positive. |
| `prove v-u > 0` | The real number u is less than v. Only 0 is allowed on the right of `>` and `!=`. |

### Points, lines and circles

| Syntax | What it checks |
| --- | --- |
| `prove equal P Q` | P and Q coincide. |
| `prove collinear A B C` | A, B and C lie on one line. |
| `prove cyclic A B C D` | A circle passes through all four points. The points need not all be distinct. |
| `prove on_line P AB` | P lies on line AB, possibly beyond the segment. |
| `prove on_circle P (ABC)` | P lies on the circle through A, B and C. |
| `prove parallel AB CD` | Lines AB and CD are parallel or coincident. |
| `prove perpendicular AB CD` | Lines AB and CD are perpendicular. |
| `prove concurrent l m n` | Three lines share a finite point. |
| `prove tangent l (ABC)` | Line l is tangent to circle ABC. Write the line first. |
| `prove tangent c d` | Two distinct circles touch internally or externally. |

### Lengths, ratios and areas

| Syntax | What it checks |
| --- | --- |
| `prove equal_length A B C D` | AB and CD have equal lengths. |
| `prove equal_product A B C D E F G H` | The products of lengths AB × CD and EF × GH are equal. |
| `prove equal_area A B C D E F` | Triangles ABC and DEF have equal areas. |
| `prove equal_area A B C D E F G H` | Quadrilaterals ABCD and EFGH have equal areas. List the vertices around each boundary without crossing sides. |
| `prove equal u v` | Two named lengths or two named ratios are equal. |
| `prove equal k 3/2` | The distance ratio or similarity ratio k equals 3/2. The right side can be a nonnegative rational number. |
| `prove abs2(A-B) = 4` | AB has length 2. You cannot compare the result of `distance` directly to a number. |

### Triangle areas

| Syntax | Meaning |
| --- | --- |
| `area(ABC)` | Unsigned area. Collinear or coincident points give zero. |
| `area_signed(ABC)` | Signed area, positive when A, B and C are in counterclockwise order and negative in clockwise order. |
| `area(A_1,B_1,C_1)` | Supply three named points. For an expression, first define a point such as `M = point (A+B)/2`. |
| `let s = area_signed(ABC)` | Both area functions work in `let`, `calculate`, `assume` and `prove`. An area in a denominator must be nonzero. |
| `prove area(AMC) = area(BMC)` | Compare areas. If the orientation is unknown, the solver may be unable to compare sums or differences of areas. See [area signs](LIMITATIONS_EN.md#area-sign). |

<a id="angles"></a>

### Directed angles and arguments

| Syntax | Meaning |
| --- | --- |
| `angle_directed(ABC)` | The angle from ray BA to ray BC, measured counterclockwise. B must be distinct from both A and C. |
| `prove angle_directed(ABC) = angle_directed(DEF) mod 180` | Check whether the difference is a multiple of 180°. This alone does not establish equality of ordinary angles. |
| `prove angle_directed(ABC) = angle_directed(DEF) mod 360` | Check whether the difference is a multiple of 360°. Directed angles require one of these two moduli. |
| `prove arg(z) = arg(w)` | Compare the arguments of two nonzero complex numbers. With arguments alone, the default modulus is 360°. |
| `prove 2*arg(z) = arg(z^2)` | Compare sums, differences and integer multiples of directed angles and arguments. You cannot use `calculate` to obtain a degree measure. |
| `prove perpendicular BA BC` | Check whether ∠ABC is a right angle. |

### Equilateral triangles, rectangles and similarity

| Syntax | What it checks |
| --- | --- |
| `prove equilateral A B C` | All three sides have equal lengths. |
| `prove rectangle A B C D` | The vertices A, B, C and D form a rectangle in that order, allowing degenerate cases. The abbreviation `rect` also works. |
| `prove similar_direct A B C X Y Z` | Orientation-preserving similarity. |
| `prove similar_opposite A B C X Y Z` | Orientation-reversing similarity. |
| `prove similar A B C X Y Z` | Similarity in either orientation. |
| `prove strict similar A B C X Y Z` | The correspondence is A to X, B to Y and C to Z. With `strict`, neither triple may be collinear. |
| `prove strict equilateral A B C` | You can also use `strict` for equilateral triangles and rectangles to exclude sides of length zero. |

## Change the diagram

| Syntax | Meaning |
| --- | --- |
| `draw A M (ABC)` | Show points A and M and the circle through A, B and C. |
| `hide A M (ABC)` | Hide the specified points and circle. |
| `draw l` / `hide l` | Show or hide a previously defined line l. |
| `draw segment A P` / `hide segment A P` | Draw or hide segment AP. |
| `draw ray B M` / `hide ray B M` | Draw or hide the ray from B through M. |
| `hide P` | Hide P in the diagram. Calculations can still use P, and segments and rays through it stay visible. |
| `draw P` | Show P again. Specify one segment or ray per line. Keep the same point order when hiding it. |

## Comments and construction checks

| Syntax | Meaning |
| --- | --- |
| `P on BC  # @problem` | Mark a construction given in the problem. Use one tag at the end of a construction line. |
| `X = meet AB CD  # @aux` | Mark an auxiliary construction you added. Its validity must be checked. It stays visible in the diagram. |

### Settings → Check constructions

If the problem defines X as the intersection of lines AB and CD, you may assume that this intersection exists and is unique. If you introduce X yourself, you also need to establish existence and uniqueness.

| Setting | Effect |
| --- | --- |
| Marked lines only | Check only constructions marked `# @aux`. Assume all others are possible. |
| Except marked lines | Check all constructions except those marked `# @problem`. |
| All lines | Check every construction, including those marked `# @problem`. |

<a id="screen"></a>

## Enter and run code

| Action | How to do it |
| --- | --- |
| Start your own drawing | Choose File → New. To switch from an example’s source page to its diagram, choose Code & proof. |
| Look up a command | Choose Help → Command list or press F1 in the editor. Search by name or description and select an example to insert it. |
| Show suggestions | Press Ctrl+Space. Use the arrow keys and Tab to choose a suggestion, or tap it. Press Esc to close the list. Line names and rotation angles are excluded from expression suggestions. |
| Add or change a goal | Use Set goal or Command list to add a line or replace the selected goal. |
| Choose a directed angle | Under Set goal → Equal angles, choose mod π or mod 2π. Select the vertex second for each angle. |
| Run or stop | Select a goal in the proof panel, then choose Prove or Calculate, or press Ctrl+Enter. Choose Stop to interrupt it. |
| Multiple goals | Each line is checked independently. Earlier conclusions do not become assumptions for later lines. Switch between goals to review results until you edit the code. |
| Timing | Elapsed time includes initial setup and waiting for results. “Time for this line” shows how long the calculation took for the selected goal. |

### Use suggestions

| Type | Suggested commands |
|---|---|
| `varu` or `unit_v` | `var_unit` |
| `l = bi` | `bisector_internal`, `bisector_external`, `bisector_perp` |
| `prove sim` | `similar`, `similar_direct`, `similar_opposite` |
| `let s = areas` | `area_signed(` |

### Work with the diagram

| Action | How to do it |
| --- | --- |
| Select objects first | In Select and move, pick objects to see available constructions. Select an object again to deselect it. |
| Define a point by an expression | Choose Point → Point from expression. For the midpoint of A and B, enter `M` as the name and `(A+B)/2` as the expression. |
| Draw a segment | Use Line → Segment and choose the start and end points. Press Esc to cancel before finishing. |
| Draw a polygon | Use Line → Polygon. Select vertices in order, then click the first point or Close polygon. Use Back to undo the last point. Drawing the sides does not imply that the polygon is convex or that its vertices lie on a circle. |
| Rename a point | Select the point or place the cursor on its name in the editor. Press F2. Related line and circle names update too. Comments stay unchanged. Use Ctrl+Z to undo. |
| Adjust variables | In Coordinates, change the real and imaginary parts of a complex variable, the value of a real variable, or the argument of a unit variable. You can also drag points defined by a variable or its conjugate. |
| Find hidden objects | Open the arrow next to Select and choose Objects → Hidden only. Select a name to show the object again. If a `hide` command hides it, selecting the name takes you to that line. |
| Copy the diagram | File → Copy diagram as image copies the current view as a PNG with a white background and twice the width and height. Selection highlights and construction suggestions are excluded. If pasting images is unavailable, use Export PNG. |

### Save projects and drafts

| Action | How it works |
| --- | --- |
| Save and open | Save with `Ctrl+S`. Open the saved file with `Ctrl+O` to restore the code and view settings together. A code-only file omits the layout and construction settings. |
| Drafts and examples | The browser saves drafts automatically. Unedited examples open with the latest content. Edited examples retain your changes to code and diagrams. File → Restore example discards your changes to that example and loads the latest version. |
| Editing in multiple tabs | If edits in two tabs conflict, the app keeps the first saved draft and saves the other changes separately. Use File → Download conflicting drafts to get the JSON file. Each tab retains the latest conflicting copy for each drawing. |
| Delete history | Confirming File → Delete all history… removes the current drawing, all drafts including edited examples and conflicting copies, and the undo and redo history. Settings and downloaded files remain. Autosave stops in any other tabs that were already open. In those tabs, save work with Ctrl+S before reloading. |

## Troubleshooting

| Message or action | What to do |
| --- | --- |
| Input error | Find the indicated line in the editor. For example, if N in `draw ray B N` is undefined and you meant M, change it to `draw ray B M`. Press `Ctrl+Enter` to retry. Use `Ctrl+Z` to undo the last edit. |
| Cannot draw this numerical example | Check for coincident points or parallel lines. Move a free point slightly and inspect the diagram. A successful drawing shows only one possible configuration. |
| Proved with conditions | Review the remaining conditions. If a line number is a button, select it to locate the relevant code. Check which conditions the problem gives and which still need proof. |
| Not proved | The solver could not prove the claim from this input. This does not mean the claim is false. |
| Report a bug or suggest a feature | Choose the appropriate item under Help. Review the details and copy the text. Nothing is sent automatically. |

## Find older spellings

| Older spelling | Suggested spelling |
|---|---|
| `realvar` | `var_real` |
| `unitvar` | `var_unit` |
| `dangle` | `angle_directed` |
| `internal_bisector` | `bisector_internal` |
| `external_bisector` | `bisector_external` |
| `perp_bisector` | `bisector_perp` |
| `external_divide` | `divide_external` |
| `point_reflect` | `reflect_point` |
| `arc_midpoint` | `midpoint_arc` |
| `chord_midpoint` | `midpoint_chord` |
| `centered` | `circle_center` |
| `diameter` | `circle_diameter` |
| `common_tangent` | `tangent_common` |
| `unique_contact` | `contact_unique` |
| `unique_intersection` | `intersection_unique` |
| `direct_similar` | `similar_direct` |
| `opposite_similar` | `similar_opposite` |
| `strict_similarity_ratio` | `similarity_ratio_strict` |

[Back to README](../README_EN.md)
