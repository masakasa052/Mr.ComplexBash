# Frequently asked questions

[Back to README](../README_EN.md)

## Can I just paste in a problem statement?

Mr.ComplexBash cannot interpret a problem statement directly. Draw the figure or enter the construction steps in code, then choose what to prove. For a first example, open **Help → Getting started**.

To ask an AI assistant to write the code, open **Help → Generative AI manual (Japanese)** and select **Copy all**. Send the manual and your problem to the assistant. Check the generated code for extra assumptions and make sure the proof goal matches the problem.

## Why can’t I prove a claim that looks true in the diagram?

The diagram shows one configuration at a time. Check the order of the points. If there are two intersections, check which one you chose. Even for a true claim, Mr.ComplexBash may be unable to verify all the conditions it needs. See [Reading proof results](LIMITATIONS_EN.md).

## Why doesn't the diagram change when I add an assumption?

An equation entered with `assume` affects calculations and proofs. The points in the diagram stay where they are. To keep a condition true as you drag points, see [Constructions and assumptions](CODE_MANUAL_EN.md#assume).

## Why is the calculation taking so long?

The browser version loads the calculation files on first use. This usually happens only once while you keep the page open. If one problem takes a long time, select **Stop** and see whether you can remove any unnecessary auxiliary points or avoid computing some intersections.

## Where is my draft?

Drafts are stored in your browser. Open the same address in the browser you used before. If you started the app locally, make sure the port number matches.

## Can I continue working on another computer?

1. On the original computer, select **File → Save project**.
2. Transfer the saved JSON file to the other computer.
3. Open Mr.ComplexBash, select **File → Open…** and choose the JSON file.

**Save code** omits point positions and display settings.

## Why won't the app start after I extract the ZIP file?

Extract the entire archive and check which files it contains. If you open the HTML file directly, calculations may fail.

| Files in the archive | How to start the app |
| --- | --- |
| `requirements.txt` and the `ui` folder | Follow the [Python setup instructions](../DEVELOPMENT.md#english). |
| `start.cmd` and `preview.py` (preview version) | Install Python 3 if needed. On Windows, open `start.cmd`. On macOS or Linux, run `python3 -I preview.py` in the same folder. |

[Code manual](CODE_MANUAL_EN.md) · [Code examples](CODE_EXAMPLES_EN.md) · [Report a bug](../CONTRIBUTING.md)

[Back to README](../README_EN.md)
