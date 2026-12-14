---
title: Layered Carbon Fiber PLA Composites
slug: pla-cf-composites
section: engineering
hook: Tensile and flexural tests on 3D-printed sandwiches of PLA and carbon fiber PLA across 30 layer and nozzle combinations. Published as first author in the Journal of Manufacturing and Materials Processing (2025).
role: First author, with Ryan Mendenhall and Dr. Babak Eslami
timeframe: Published August 2025   # TODO: add the months the work ran
skills: [Testing and data]
tools: [Bambu Lab X1C with AMS, Tinius Olsen 100 ST, ADMET eXpert 5600, Asylum Research MFP3D AFM, Python, MATLAB]
hero: /assets/projects/pla-cf-composites/hero.png
hero_alt: Line plot of flexural strength against the share of carbon fiber PLA layers for 0.4, 0.6, and 0.8 mm nozzles. Strength falls as the carbon fiber share rises, and the 0.8 mm nozzle is strongest at every ratio.
featured: false
order: 20
updated: 2026-12-14
published: true
---

{% assign img = '/assets/projects/pla-cf-composites/' | relative_url %}

## Overview

Carbon fiber filled PLA (PLA-CF) is stiffer than plain PLA but more brittle. Most FDM studies of it look at one print parameter at a time. This study asked what happens when the two filaments are layered in one part, and how nozzle size changes the result. A multi-material printer can switch filaments between layers, so this needs no special feedstock.

I printed tensile and three-point bend specimens as sandwiches of PLA and PLA-CF, varied the share of each material and which one sat in the core, and repeated the set at three nozzle sizes. Flexural strength dropped as the PLA-CF share rose, while tensile strength moved much less. Larger nozzles gave higher strength in both tests. The work was published in the *Journal of Manufacturing and Materials Processing* in August 2025 [1], and the full paper is open access at <a href="https://doi.org/10.3390/jmmp9090288">doi.org/10.3390/jmmp9090288</a>.

## Specimens

All specimens were printed on a Bambu Lab X1C with its Automatic Material System, using Bambu Lab PLA Basic (red) and Bambu Lab PLA-CF (black). Each specimen was 3 mm thick, printed as ten 0.3 mm layers at 220 °C nozzle and 55 °C bed temperature on textured PEI, with 2 wall loops and 100% rectilinear infill. Tensile specimens followed ASTM D638 and bend specimens followed ASTM D790. Specimens were tested as printed, with no annealing or drying.

Each specimen was a symmetric sandwich. In the PLA-CF core set, PLA-CF filled the middle layers and PLA formed the outer layers. In the PLA core set, the order was reversed. The PLA share ran from 0 to 100% in 20% steps, the smallest step that keeps ten layers symmetric. A 40% PLA specimen with a PLA-CF core, for example, has two PLA layers on each face and six PLA-CF layers in the middle. The pure 0% and 100% specimens are the same in both sets, so they were printed once. Every combination was printed with 0.4, 0.6, and 0.8 mm nozzles, giving 30 configurations. Five tensile and five bend specimens were tested for each, 300 specimens in all.

## Testing

Tensile tests ran on a Tinius Olsen Model 100 ST at 1 mm/min. Three-point bend tests ran on an ADMET eXpert 5600 at 5.5 mm/min. Ultimate tensile strength (UTS) is the peak stress in tension, and ultimate flexural strength (UFS) is the flexural stress at peak load. Each reported value is the mean of five specimens.

Three microstructure measures came from image analysis of the fracture cross-sections: void fraction, mean solidity of the printed beads, and the perimeter-to-area ratio of the beads. Bimodal atomic force microscopy (AFM) on an Asylum Research MFP3D compared the surfaces of the two filaments. For AFM, each filament was dissolved in isopropyl alcohol, spin-coated onto a silicon wafer at 1500 RPM for 60 s, and conditioned for 24 h at 20 °C and 30% relative humidity.

## Results

Flexural strength fell as the PLA-CF share rose (Figure 1). With a 0.4 mm nozzle, pure PLA reached 71.8 MPa and pure PLA-CF reached 62.0 MPa, the lowest UFS in the study. With a 0.8 mm nozzle, the same pair reached 77.9 and 71.3 MPa. Tensile strength changed much less. All 30 configurations fell between 34.4 and 42.4 MPa, and the trend with PLA-CF share differed from one nozzle to the next. The highest UTS, 42.4 MPa, came from a 0.8 mm specimen with a PLA-CF core making up 80% of the layers.

<figure>
  <a href="{{ img }}fig-strength-vs-ratio.svg"><img src="{{ img }}fig-strength-vs-ratio.svg" alt="Four plots of strength against the share of carbon fiber PLA layers for three nozzle sizes. Tensile strength stays between about 34 and 43 MPa with no common trend. Flexural strength falls as the carbon fiber share rises, more steeply with a PLA core, and is highest with the 0.8 mm nozzle." loading="lazy"></a>
  <figcaption>Figure 1. Mean UTS (a, b) and UFS (c, d) against the share of PLA-CF layers, for the PLA-CF core and PLA core sets. Error bars are one standard deviation of five specimens. Data from Table 2 of [1].</figcaption>
</figure>

Nozzle size had the most consistent effect. Averaged over all configurations, UFS was 67.1 MPa at 0.4 mm, 71.9 MPa at 0.6 mm, and 74.0 MPa at 0.8 mm. Mean UTS rose from 38.2 to 40.3 MPa over the same range. The fracture cross-sections showed smaller gaps between extrusions with the 0.8 mm nozzle, which points to better bonding between beads.

Core placement mattered for bending. At every nozzle size and every mixed ratio, the PLA-CF core set had a higher UFS than the PLA core set with the same layer counts, by 0.5 to 7.6 MPa. In three-point bending the outer layers carry the highest stress, and PLA alone was stronger in bending than PLA-CF alone, so PLA faces with a PLA-CF core suit parts loaded in bending. The weakest tensile result, 34.4 MPa, was a 0.4 mm PLA core specimen with PLA-CF in 80% of the layers.

Figure 2 plots each configuration's UTS against its UFS, which shows the tensile and flexural trade-off the paper set out to map. A mid-range ratio of 40 to 60% PLA-CF gives the best balance. With a 0.8 mm nozzle and a PLA-CF core, that range kept UFS at 76.1 to 76.7 MPa, within 1.8 MPa of pure PLA, and raised UTS by 1.1 to 1.6 MPa over pure PLA.

<figure>
  <a href="{{ img }}fig-tradeoff-map.svg"><img src="{{ img }}fig-tradeoff-map.svg" alt="Scatter plot of flexural strength against tensile strength for all 30 configurations, marked by nozzle size and core material and labeled with the carbon fiber PLA share. The 0.8 mm PLA-CF core points sit at the upper right." loading="lazy"></a>
  <figcaption>Figure 2. UFS against UTS for every configuration. Open markers are the PLA-CF core set and filled markers the PLA core set. Labels give the PLA-CF share of layers. Data from Table 2 of [1].</figcaption>
</figure>

## Microstructure

Flexural strength tracked bead quality more closely than tensile strength did (Figure 3). Across all 30 configurations, UFS correlated with mean bead solidity (r = +0.50) and against perimeter-to-area ratio (r = −0.47) and void fraction (r = −0.33). The same measures barely moved with UTS, with r between −0.13 and +0.11. Smooth, well-fused beads with fewer voids gave stronger parts in bending. The PLA-CF regions of the fracture surfaces broke cleanly with no stretched extrusions, and the PLA regions showed deformed, elongated extrusions, which matches the brittleness of the filled filament (Figure 4).

<figure>
  <a href="{{ img }}fig-microstructure-ufs.svg"><img src="{{ img }}fig-microstructure-ufs.svg" alt="Two scatter plots of flexural strength against mean bead solidity, which trends upward, and against perimeter-to-area ratio, which trends downward." loading="lazy"></a>
  <figcaption>Figure 3. UFS against mean solidity and perimeter-to-area ratio for all 30 configurations, with least-squares lines. Correlations computed from the rounded values in Table 2 of [1] are within 0.01 of the published r values.</figcaption>
</figure>

<figure>
  <a href="{{ img }}fig-paper-cross-sections.jpg"><img src="{{ img }}fig-paper-cross-sections.jpg" alt="Two grids of fracture cross-sections of tensile specimens, one for each core set, with rows for the 0.4, 0.6, and 0.8 mm nozzles and columns from 100% to 0% PLA-CF. Black layers are PLA-CF and red layers are PLA." loading="lazy"></a>
  <figcaption>Figure 4. Fracture cross-sections of tensile specimens for the PLA-CF core set (left) and the PLA core set (right), by nozzle diameter and PLA-CF share. Black is PLA-CF and red is PLA. Reproduced from [1], an open-access article under a Creative Commons Attribution license.</figcaption>
</figure>


The AFM scans showed fibers in the PLA-CF film (Figure 5) and uneven stiffness across its surface, most strongly at the fiber and polymer boundaries. The PLA film was smoother and more uniform. These are thin-film surface measurements and do not describe bulk stiffness.

<figure>
  <a href="{{ img }}fig-paper-afm.jpg"><img src="{{ img }}fig-paper-afm.jpg" alt="Four AFM scans. Height images of PLA-CF and PLA films on a 0 to 60 nm scale, and second-eigenmode phase images on a 50 to 90 degree scale. The PLA-CF phase image shows dark spots in lines, and the PLA phase image is more uniform." loading="lazy"></a>
  <figcaption>Figure 5. Bimodal AFM height (a, b) and second-eigenmode phase (c, d) images of PLA-CF and PLA thin films, 500 nm by 500 nm scans. Reproduced from [1], an open-access article under a Creative Commons Attribution license.</figcaption>
</figure>

## Limitations and next steps

The specimens were tested as printed. Manufacturer datasheet values for these filaments come from annealed and dried specimens, which is one likely reason the strengths here are lower. The study covers static strength only, at one layer height and one set of print temperatures. The next steps named in the paper are dynamic and fatigue loading, other fiber reinforcements such as glass and aramid, and finite element analysis of the stress in each layer.

## My role

I was first author. I shaped the study and its test methods with Dr. Babak Eslami and Ryan Mendenhall, ran the experiments with Ryan, set up the tensile and bend test workflows with automated data reduction in Python and MATLAB, ran the analysis, made the figures, and wrote the original draft. Dr. Eslami supervised the work, provided the lab resources, and secured the funding from the Pennsylvania Department of Community and Economic Development.

## References

[1] B. Blake, R. Mendenhall, and B. Eslami, "Balancing strength and flexibility: Mechanical characterization of carbon fiber-reinforced PLA composites in FDM 3D printing," *Journal of Manufacturing and Materials Processing*, vol. 9, no. 9, Art. 288, 2025. <a href="https://doi.org/10.3390/jmmp9090288">doi.org/10.3390/jmmp9090288</a>
