---
title: Engineering Projects
permalink: /projects/
---
<p class="section-title"><b>ENGINEERING PROJECTS</b></p>

<p class="center">Mechanical design, analysis, fabrication, and test work. Select a title for the full write-up.</p>

<p class="notice"><b>NOTE:</b> This site is new and does not include all of my projects yet. For projects not documented here, see my <a href="{{ '/resume/' | relative_url }}">resume</a> or <a href="mailto:{{ site.email }}">email me</a> for more information.</p>

{% assign items = site.projects | where: "section", "engineering" | sort: "order" %}
{% if items.size > 0 %}
<table class="projects" border="1" cellpadding="6" cellspacing="0">
{% for p in items %}{% include project-card.html project=p %}{% endfor %}
</table>
{% else %}
<p class="center">Projects are in progress.</p>
{% endif %}
