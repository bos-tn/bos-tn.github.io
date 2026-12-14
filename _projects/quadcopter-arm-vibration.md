---
title: Quadcopter Arm Vibration
slug: quadcopter-arm-vibration
section: engineering
hook: We flew the same quadcopter with carbon fiber, PLA, ABS and PETG arms. I rebuilt our analysis so you can see how each arm bends and twists.
role: Team build and flight testing, individual CAD reconstruction and modal analysis
timeframe: High school senior project
tools: [3D printing, onboard accelerometer, Python, Gmsh, ANSYS Mechanical APDL]
skills: [Design and CAD, Analysis and simulation, Testing and data]
hero: /assets/projects/quadcopter-arm-vibration/workbench.png
hero_alt: The assembled quadcopter on my workbench.
inline_hero: true
featured: false
order: 30
updated: 2026-12-14
published: true
---

{% assign img = '/assets/projects/quadcopter-arm-vibration/' | relative_url %}

<link rel="stylesheet" href="{{ img }}instruments.css">
<script defer src="{{ img }}instruments.js"></script>

<aside class="quad-note"><b>About this reconstruction.</b> I lost our original measurements when my school account closed. The photos and flight footage survived. The numbers here come from estimates, published specifications and new simulations that illustrate how we studied vibration in flight.</aside>

Figure 1 compares the four materials. <span id="motion-guide" hidden>Start with vertical bending, then select torsion to see the two sides of the motor mount move in opposite directions.</span>

<figure id="arm-lab">
  <div class="instrument" data-modes="{{ img }}modes.json" hidden>
    <div class="win-title"><span class="pixel-wave" aria-hidden="true"></span>ArmLab &nbsp;|&nbsp; Modal analysis
      <button type="button" class="expand" aria-label="Expand viewer" title="Expand viewer">⛶</button>
    </div>
    <div class="mode-tools">
      <label>Mode <select id="arm-mode">
        <option>1. Vertical bending</option>
        <option>2. Lateral bending</option>
        <option>3. Torsion</option>
        <option>4. Second vertical bending</option>
        <option>5. Second lateral bending</option>
        <option>6. Third vertical bending</option>
      </select></label>
      <button type="button" id="arm-mesh" aria-pressed="false">Show mesh</button>
      <button type="button" id="arm-reset">Reset view</button>
    </div>
    <div class="lab-panels">
      <div class="scope inset">
        <canvas tabindex="0" aria-label="Animated arm mode. Drag or use the arrow keys to rotate the view."></canvas>
        <div class="scope-id"></div>
        <div class="scope-tip">Drag to rotate</div>
        <div class="color-key">Relative displacement <span>0</span><i></i><span>1</span></div>
      </div>
      <div class="readings">
        <div class="meter inset"><span>Natural frequency</span><output aria-live="polite"></output></div>
        <div class="material-list" role="group" aria-label="Select an arm material"></div>
      </div>
    </div>
    <div class="transport">
      <button type="button" id="arm-play">Pause</button>
      <label for="arm-phase">Phase</label>
      <input id="arm-phase" type="range" min="0" max="360" value="0" aria-label="Phase angle in degrees">
      <span class="phase-value"></span>
    </div>
    <div class="status inset"></div>
  </div>
  <div id="static-modes">
    <img src="{{ img }}first-mode.png" alt="First bending frequencies in Hz. Carbon fiber 95.6, PLA 25.9, ABS 20.3, PETG 20.0.">
  </div>
  <figcaption>Figure 1. Free vibration of a single arm with both frame holes fixed and 35 g distributed across the motor slots. <span id="motion-note" hidden>The animation exaggerates motion and plays each mode at the same speed. Color shows displacement relative to the maximum for that mode.</span></figcaption>
</figure>

## Why change the arms?

Each arm carries a motor at one end and bolts to the center frame at the other. We wanted to find out whether changing the arm material would shift the frequencies at which the frame vibrated. We kept the center plates and printed just the arms.

## From the bench to the field

The motor layout on the workbench shows where the four arms meet the frame. We also built a lift fixture with a metal platform suspended below the aircraft. For the vibration tests, we varied flight speed and recorded acceleration with the onboard sensor. Figure 2 collects the photos and two views of the aircraft in flight.

<figure id="flight-archive">
  <div class="instrument">
    <div class="win-title"><span class="pixel-film" aria-hidden="true"></span>Flight archive &nbsp;|&nbsp; Photos and video</div>
    <div class="media-list" role="group" aria-label="Project media" hidden>
      <button type="button" aria-pressed="true">Workbench</button>
      <button type="button" aria-pressed="false">Lift test</button>
      <button type="button" aria-pressed="false">Indoor flight</button>
      <button type="button" aria-pressed="false">Onboard flight</button>
    </div>
    <div class="screen inset">
      <img src="{{ img }}workbench.png" alt="Assembled quadcopter with four motors on a workbench." loading="lazy">
      <img hidden src="{{ img }}lift-test.png" alt="Metal platform suspended by chains underneath the quadcopter." loading="lazy">
      <video hidden controls playsinline preload="none" poster="{{ img }}indoor.jpg" src="{{ img }}indoor.mp4" aria-label="Side view of the drone descending indoors, silent"></video>
      <video hidden controls playsinline preload="none" poster="{{ img }}outdoor.jpg" src="{{ img }}outdoor.mp4" aria-label="Onboard view of takeoff and flight over the lawn, silent"></video>
    </div>
    <div class="status inset" aria-live="polite">The assembled quadcopter on the workbench.</div>
  </div>
  <noscript><a href="{{ img }}lift-test.png">Lift test</a> | <a href="{{ img }}indoor.mp4">Indoor flight</a> | <a href="{{ img }}outdoor.mp4">Onboard flight</a></noscript>
  <figcaption>Figure 2. Original build and test footage. The indoor clip shows the drone descending. The onboard clip starts in the grass and follows the flight across the lawn.</figcaption>
</figure>

## Rebuilding the arm in CAD

I scaled the model using the supplier’s 295 mm wheelbase and 5 mm arm thickness [1]. The holes at the frame end are offset. As Figure 3 shows, I could model one profile, mirror it for the adjacent arm and use the same pair on the opposite side.

<figure>
  <a href="{{ img }}arms.png"><img src="{{ img }}arms.png" loading="lazy" alt="Plan view of two mirrored pairs of arms with enlarged profiles showing the offset mounting holes."></a>
  <figcaption>Figure 3. Motor spacing and arm profiles. The enlarged view shows the two frame holes, the straight section and the four motor slots.</figcaption>
</figure>

## What the model predicts

I solved for six natural frequencies per material in ANSYS Mechanical APDL 2026 R1. The carbon fiber model used directional stiffness values for a woven laminate [2]. I modeled each printed arm as a solid with the same stiffness in every direction [3]. In a printed part, infill and layer orientation also affect the stiffness.

Table 1 shows that the carbon fiber arm’s first bending frequency was nearly four times that of PLA. The 0.3 Hz difference between ABS and PETG is too small to rank the original prints without knowing their print settings.

<table class="quad-results">
  <caption>Table 1. First three calculated natural frequencies for each arm material.</caption>
  <thead><tr><th scope="col">Material</th><th scope="col">Vertical bending (Hz)</th><th scope="col">Lateral bending (Hz)</th><th scope="col">Torsion (Hz)</th></tr></thead>
  <tbody>
    <tr><th scope="row">Carbon fiber</th><td>95.6</td><td>267.7</td><td>374.0</td></tr>
    <tr><th scope="row">PLA</th><td>25.9</td><td>73.1</td><td>223.9</td></tr>
    <tr><th scope="row">ABS</th><td>20.3</td><td>57.3</td><td>175.0</td></tr>
    <tr><th scope="row">PETG</th><td>20.0</td><td>56.5</td><td>171.4</td></tr>
  </tbody>
</table>

I checked the first PLA mode by treating the arm as a cantilever with a mass at its free end [4]. The beam calculation and the finite element model both gave 25.9 Hz. Increasing the mesh from 9,023 to 15,124 quadratic tetrahedra changed the predicted frequencies by at most 0.56% across all 24 cases.

## Connecting the modes to flight speed

The number I would look for in a PLA flight log is a peak near 26 Hz. I would compare acceleration spectra from equal intervals at steady flight speeds and check whether the peak grew or shifted as the aircraft sped up. The accelerometer picks up the motors and center frame as well as the arms. The model gives me a frequency to investigate, but the speed at which the drone vibrated most remains an open question.

[Return to the interactive model](#arm-lab)

## References

[1] FPVDrone, [295 mm carbon fiber quadcopter frame](https://www.amazon.com/dp/B086X2JZD6), ASIN B086X2JZD6.

[2] Toray, [E722 woven laminate properties](https://www.toraytac.com/media/6b3fca19-816d-471c-a7f2-805b6908ef16/MCGlSA/TAC/Documents/Data_sheets/Thermoset/UD%20tapes%20and%20prepregs/E722_Epoxy_PDS.pdf#page=2), product data sheet, p. 2.

[3] D. Akgümüş, [Mechanical properties of FDM-printed engineering materials](https://doi.org/10.3390/polym18161998), *Polymers*, vol. 18, no. 16, 2026, Table 2.

[4] D. J. Inman, [Engineering Vibration](https://api.pageplace.de/preview/DT0400.9780273785217_A24571595/preview-9780273785217_A24571595.pdf#page=65), 4th ed., Sec. 1.5, Eqs. (1.75) and (1.76).
