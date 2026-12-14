---
title: About
permalink: /about/
---
<p class="section-title"><b>ABOUT ME</b></p>

{% include wip-notice.html %}

<p class="center"><img class="portrait" src="{{ '/assets/images/boston-blake.jpg' | relative_url }}" alt="Portrait of Boston Blake in a gray blazer and black shirt." width="300" height="293"></p>

<div class="case-body">

<p>I am Boston Blake, a mechanical engineering graduate student at Widener University in Chester, Pennsylvania. I finished my B.S. in May 2026 and will finish my M.S. in May 2027.</p>

<p>I like hands-on work. I take a part or a test rig from a sketch to something that runs, then use the test data to decide what to change next. For senior design I led a team of six that built a vibration test table for eVTOL isolators, sponsored by Boeing and Parker Lord. The <a href="{{ '/projects/isolator-test-table/' | relative_url }}">project page</a> covers it in full.</p>

<h2>What I do now</h2>

<ul>
<li>Research assistant to Dr. Babak Eslami since December 2023. I run the department additive manufacturing lab, which has 13 printers across FDM, SLA, and SLS. I also build test fixtures and run materials tests. On a PEEK printing study with American Additive Manufacturing, our CFD model of a high-temperature printer's heated chamber showed where on the bed parts warp least.</li>
<li>Teaching assistant for Fluid Mechanics since June 2026. I work with about 20 students a term and tutor across the mechanical engineering courses.</li>
<li>Technical manager for the Widener Esports arena since June 2026. I keep about 40 PCs, the servers, the network, and the streaming setup running.</li>
</ul>

<h2>What I am looking for</h2>

<p>A full-time R&amp;D, test, or prototype engineering role starting in May 2027. I am also open to part-time work now. I am most interested in aerospace and eVTOL, energy, and additive manufacturing equipment.</p>

<h2>Contact</h2>

<ul>
{% if site.email != "" %}<li>Email: <a href="mailto:{{ site.email }}">{{ site.email }}</a></li>{% endif %}
{% if site.linkedin != "" %}<li><a href="{{ site.linkedin }}">LinkedIn</a></li>{% endif %}
{% if site.github != "" %}<li><a href="https://github.com/{{ site.github }}">GitHub</a></li>{% endif %}
<li>For side work, see the <a href="{{ '/consulting/' | relative_url }}">Consulting</a> page.</li>
</ul>

</div>
