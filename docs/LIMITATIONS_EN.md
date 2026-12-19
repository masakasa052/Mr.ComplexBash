# Reading proof results and checking conditions

[Back to README](../README_EN.md)

Mr.ComplexBash uses complex coordinates to check whether your conclusion follows from the construction and assumptions you enter. The diagram shows one configuration and may not satisfy the equations you assume. **When you see “Proved”, check that the assumptions and conclusion match the original problem.**

## What the results mean

| Result | Meaning |
| --- | --- |
| Proved | Mr.ComplexBash verified the conclusion under the conditions and settings you specified. |
| Proved with conditions | The conclusion holds under the additional conditions shown. Check whether the problem states each condition. If it doesn’t, prove that condition separately. |
| Not proved | This result alone does not tell you whether the claim is true. |
| Construction failed | Check that the construction or expression is defined. Two points may coincide, or a divisor may be zero. |
| Counterexample found | Mr.ComplexBash found a configuration that satisfies the conditions you entered but violates the conclusion. Check that it also satisfies every condition in the original problem. |
| Result / Result with conditions | This is the value of the expression you entered. If conditions appear, use the value only when they hold. |

## Adding auxiliary points

If a problem says “Let X be the intersection of lines AB and CD”, you can assume the lines have a unique intersection. If you introduce X yourself, you also need to show that the lines are neither parallel nor coincident.

With the default settings, mark an intersection you introduce as `X = meet AB CD  # @aux`. Choose **Settings → Check constructions** to decide which steps Mr.ComplexBash checks for feasibility.

| Setting | Which constructions are checked? |
| --- | --- |
| Marked lines only (default) | Mr.ComplexBash checks steps marked `# @aux` at the end of the line. It treats unmarked steps as given in the problem. |
| Except marked lines | Mr.ComplexBash treats steps marked `# @problem` as given and checks the rest. |
| All lines | Mr.ComplexBash checks every step, including those marked `# @problem`. |

## Conditions that are easy to miss

| Topic | What to check |
| --- | --- |
| Coincident points | All three side lengths are equal even when all three vertices coincide. Use `prove strict equilateral A B C` to exclude this case. |
| Denominators | `(A-B)/(A-B)` simplifies to 1, but the original expression is undefined when A and B coincide. |
| Order and intersections | A point on a line may lie outside the segment. If the conclusion depends on the order around a circle or the choice of intersection, check every case the problem allows. |
| Signs of square roots | For real $x$, $\sqrt{x^2}=\lvert x\rvert$. You can write this as $x$ only if $x\geq 0$. The diagram alone cannot establish the sign. |
| Assumed equations | With `assume`, check two things separately. Does the conclusion follow from the assumptions? Is there a configuration that satisfies them all at once? |

<a id="area-sign"></a>

## The sign of an area

Reversing the order of a triangle's vertices leaves its area unchanged. Its signed area changes sign. Counterclockwise order gives a positive value and clockwise order gives a negative value.

For example, let M lie strictly between A and B on side AB of triangle ABC. The vertex orders A → M → C and B → M → C give opposite orientations. To show their areas are equal using signed areas, prove that the signed areas **add up to zero**. If you only know that M lies on line AB, also consider positions outside segment AB.

## When a calculation takes a long time

If several points involve different square roots, expanding the expressions can produce many terms and slow down the calculation. If you already know one intersection with a circle, using `second` to specify the other may avoid square roots.

[Code manual](CODE_MANUAL_EN.md) · [Code examples](CODE_EXAMPLES_EN.md)

[Back to README](../README_EN.md)
