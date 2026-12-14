---
title: Systems & Leadership
permalink: /systems/
---
<p class="section-title"><b>SYSTEMS &amp; LEADERSHIP</b></p>

<p class="center">Infrastructure, operations, and team leadership work alongside engineering studies.</p>

{% include wip-notice.html %}

{% assign items = site.projects | where: "section", "systems" | sort: "order" %}
{% if items.size > 0 %}
<table class="projects" border="1" cellpadding="6" cellspacing="0">
{% for p in items %}{% include project-card.html project=p %}{% endfor %}
</table>
{% else %}
<p class="center">Entries are in progress.</p>
{% endif %}

<h2>Activities</h2>
<ul>
<li><b>Widener Esports, Rocket League.</b> Team captain, 2023 to present. <a href="https://widenerpride.com/sports/esports/roster/boston-blake/12682">Roster profile</a>.</li>
<li><b>Widener University Football.</b> Middle linebacker, 2023 to 2024. <a href="https://widenerpride.com/sports/football/roster/boston-blake/12473">Roster profile</a>.</li>
<li><b>Peer Mentor.</b> Led a group of incoming first-year students, 2023 to 2024 school year.</li>
<li><b>ASME.</b> Member of the Widener University chapter, 2023 to present.</li>
</ul>
