---
title: Consulting
permalink: /consulting/
---
{% assign c = '/assets/consulting/' | relative_url %}
{% assign t = '/assets/projects/isolator-test-table/' | relative_url %}
<p class="section-title"><b>CONSULTING</b></p>

<p class="center">I take on side work in two areas. Email me with what you need and your timeline, and I will reply with what I can do and when.</p>

{% include wip-notice.html %}

<p class="center">[ <a href="#stream">Esports Stream Control Apps</a> | <a href="#cad">CAD and Prototyping</a> | <a href="#contact">Contact</a> ]</p>

<hr>

<div class="case-body">

<h2 id="stream">Esports Stream Control Apps</h2>

<p>I built the stream control app that runs the Widener Esports broadcasts. It is a Windows app that builds a full OBS scene collection and runs every scene from one control panel. Other universities have since hired me to build versions for their own esports programs.</p>

<p>For a sample of my broadcast work, see Widener Esports on <a href="https://www.youtube.com/@wideneresports">YouTube</a> <small>(external youtube.com)</small> and <a href="https://www.twitch.tv/wideneresports">Twitch</a> <small>(external twitch.tv)</small>.</p>

<ul>
<li>Builds the OBS scenes for you: Starting Soon, Matchup, Rosters, Scoreboard, Be Right Back, and Post-Match.</li>
<li>One control panel drives every scene. Score and team changes show on stream right away.</li>
<li>Imports matches and rosters from LeagueOS league sites.</li>
<li>Your school's colors, logos, and fonts.</li>
<li>One installer with automatic updates, kept in Git.</li>
</ul>

<figure>
<img src="{{ c }}stream-control-panel.jpg" alt="The stream control panel: score cards for both teams on the left, and the list of OBS scenes with Put on air buttons on the right, with the Matchup scene on air." width="1200" height="750" loading="lazy">
<figcaption>The control panel. The score is on the left and the scenes are on the right, with the Matchup scene on air.</figcaption>
</figure>

<figure>
<img src="{{ c }}stream-matchup.jpg" alt="Matchup scene: both team logos and names on either side of a VS badge, with player names and a countdown to the match." width="1200" height="675" loading="lazy">
<figcaption>The Matchup scene, with both teams and a countdown to the match.</figcaption>
</figure>

<figure>
<img src="{{ c }}stream-lineups.jpg" alt="Starting Lineups scene: both rosters listed side by side with gamer tags and player names." width="1200" height="675" loading="lazy">
<figcaption>The Starting Lineups scene. The opponent, players, and schedule in these images are sample data.</figcaption>
</figure>

<hr>

<h2 id="cad">CAD and Prototyping</h2>

<p>I design parts in CAD and build working prototypes. Side work is printed on my own FDM and SLA printers.</p>

<ul>
<li>CAD in SolidWorks, Inventor, or Onshape, from a sketch, a measured part, or a broken one.</li>
<li>Fabrication drawings with GD&amp;T for parts going to a machine shop.</li>
<li>FDM printing in PLA, PETG, ABS, ASA, TPU, and carbon fiber filled filaments such as CF-PLA and CF-nylon.</li>
<li>SLA resin printing for small parts that need fine detail and smooth surfaces.</li>
<li>Brackets, enclosures, fixtures, replacement parts, and test prototypes.</li>
<li>Help choosing a material and process for a part.</li>
</ul>

<p>The images below are from a vibration test table my 6-person senior design team designed and built at Widener. I led the team. The full write-up is on the <a href="{{ '/projects/isolator-test-table/' | relative_url }}">project page</a>.</p>

<figure>
<img src="{{ t }}cad-exploded.png" alt="Exploded CAD view showing the top plate, two motor and eccentric mass assemblies, air springs, U-bracket supports, and base plate." width="1003" height="755" loading="lazy">
<figcaption>Exploded CAD assembly of the test table.</figcaption>
</figure>

<figure>
<img src="{{ t }}erm-drawing.png" alt="Fabrication drawing of the ERM plate with GD&amp;T callouts and hole tolerances." width="1123" height="870" loading="lazy">
<figcaption>Fabrication drawing with GD&amp;T for a machined plate.</figcaption>
</figure>

<figure>
<img src="{{ t }}build-assembled.jpg" alt="The assembled table: steel base plate, aluminum supports, two servo motors and eccentric mass assemblies under the top plate." width="1600" height="1029" loading="lazy">
<figcaption>The finished table on the bench.</figcaption>
</figure>

</div>

<hr>

<p class="center" id="contact"><b>To ask about a project:</b> <a href="mailto:{{ site.consulting_email }}?subject=Consulting%20inquiry">{{ site.consulting_email }}</a><br>
<small>Please include what you need, any files or photos, and when you need it.</small></p>
