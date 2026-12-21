"""Riot Games - Rendering Technical Art Intern (League of Legends, Summer 2027) resume.

Same layout as build_activision_resume_pdf.py; content is re-prioritized for the posting:
shaders/materials for characters, VFX, environments and UI; 2D/3D optimization and profiling;
3D generalist art workflows (Maya / Substance); 3D math; Perforce.
"""
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_RIGHT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Table
from pathlib import Path

OUT = Path('docs/Resume_Riot_Rendering_TA.pdf')
BLUE, INK, MUTED, LIGHT, GRID = map(HexColor, ['#395BFF', '#101827', '#53627E', '#F3F6FC', '#D8DFED'])

styles = getSampleStyleSheet()
base = ParagraphStyle('base', parent=styles['Normal'], fontName='Helvetica', fontSize=8.3, leading=9.5, textColor=INK, spaceAfter=0)
name = ParagraphStyle('name', parent=base, fontName='Helvetica-Bold', fontSize=23, leading=24)
title = ParagraphStyle('title', parent=base, fontName='Helvetica-Bold', fontSize=10.2, leading=11.3, textColor=BLUE)
contact = ParagraphStyle('contact', parent=base, fontSize=8.25, leading=10, alignment=TA_RIGHT, textColor=MUTED)
summary = ParagraphStyle('summary', parent=base, fontSize=8.9, leading=10.2, spaceBefore=4, spaceAfter=3)
heading = ParagraphStyle('heading', parent=base, fontName='Helvetica-Bold', fontSize=10.2, leading=11.5, textColor=BLUE, spaceBefore=4.5, spaceAfter=2.4, borderColor=BLUE, borderWidth=0.85, borderPadding=2, borderSide='BOTTOM')
role = ParagraphStyle('role', parent=base, fontName='Helvetica-Bold', fontSize=10.1, leading=11)
date = ParagraphStyle('date', parent=title, fontSize=8.8, leading=10, alignment=TA_RIGHT)
meta = ParagraphStyle('meta', parent=base, fontName='Helvetica-Oblique', fontSize=7.9, leading=9.1, textColor=MUTED, spaceAfter=1)
bul = ParagraphStyle('bul', parent=base, leftIndent=7, firstLineIndent=-7, spaceAfter=0.5)
foot = ParagraphStyle('foot', parent=base, fontSize=8.25, leading=9.5)

def P(text, style=base): return Paragraph(text, style)

def exp(story, role_name, date_text, meta_text, bullets):
    story.append(Table([[P(role_name, role), P(date_text, date)]], colWidths=[5.15*inch, 1.25*inch], style=[('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LEFTPADDING',(0,0),(-1,-1),0),('RIGHTPADDING',(0,0),(-1,-1),0),('TOPPADDING',(0,0),(-1,-1),1.8),('BOTTOMPADDING',(0,0),(-1,-1),0)]))
    story.append(P(meta_text, meta))
    for b in bullets: story.append(P('• ' + b, bul))

story = []
story.append(Table([[P('MIN SEOHYEON', name), P('weare1842@gmail.com<br/>github.com/Seohyeon-Min<br/>seohyeon-min.github.io/my_portfolio<br/>linkedin.com/in/seohyeon-min', contact)],
                    [P('RENDERING TECHNICAL ARTIST | SHADERS, VFX &amp; ART PIPELINE TOOLS', title), '']],
                   colWidths=[4.55*inch, 2.35*inch], style=[('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),0),('RIGHTPADDING',(0,0),(-1,-1),0),('TOPPADDING',(0,0),(-1,-1),0),('BOTTOMPADDING',(0,0),(-1,-1),0)]))
story.append(P('<b>Rendering technical artist</b> who turns visual targets into shaders and materials for <b>characters, VFX, environments and UI</b>, '
               'measures their GPU cost in builds, and builds the editor tools artists use to iterate without code. '
               '3D generalist (Blender modeling and rigging, Substance Designer, Maya tooling) with a CS degree in real-time graphics. '
               'Currently building <b>Project: Shedi</b>, an original League-style champion with a full playable kit.', summary))

story.append(P('TECHNICAL TOOLKIT', heading))
skills = [
    [P('<b>Shaders &amp; Rendering</b>'), P('HLSL, GLSL, ShaderLab, Unity URP (Render Objects, stencil, custom passes), node-based materials (Shader Graph, Substance Designer, Blender), C++/OpenGL renderer, 3D math and linear algebra')],
    [P('<b>Content Creation</b>'), P('Blender (modeling, sculpting, rigging, Geometry Nodes), Substance Designer, Maya (Python tooling), 2D painting; character, environment and VFX asset integration')],
    [P('<b>Performance</b>'), P('Build benchmarks (FrameTimingManager, ProfilerRecorder), Unity Profiler, Frame Debugger, RenderDoc; overdraw, texture reads, BC4/BC5 compression, draw-call and shader-compile reduction')],
    [P('<b>Tools &amp; Pipeline</b>'), P('C# Unity editor tools, Python (Blender, Maya, Substance CLI, Unreal), asset import post-processors, Perforce, Git, Jira, code review')],
]
story.append(Table(skills, colWidths=[1.37*inch, 5.53*inch], style=[('BACKGROUND',(0,0),(0,-1),LIGHT),('BOX',(0,0),(-1,-1),0.35,GRID),('INNERGRID',(0,0),(-1,-1),0.35,GRID),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LEFTPADDING',(0,0),(-1,-1),5),('RIGHTPADDING',(0,0),(-1,-1),5),('TOPPADDING',(0,0),(-1,-1),3.2),('BOTTOMPADDING',(0,0),(-1,-1),3.2)]))

story.append(P('RENDERING TECHNICAL ART EXPERIENCE', heading))
exp(story, 'PROJECT: SHEDI - ORIGINAL LEAGUE-STYLE CHAMPION', 'Nov 2026 - Present', 'Rendering Technical Artist (solo) | Unity 6 URP / HLSL / C# / Blender / Substance Designer / Python', [
    'Built an original champion in League\'s art style with a full kit (passive + QWER) playable on a mid lane under League\'s top-down camera; wrote <b>49 HLSL shaders</b> for the character body and aura, ink-wash skill VFX, ground effects and range indicators, tuned for top-down readability.',
    'Built a fixed-condition <b>build benchmark</b> (16-lane stress load, frame / CPU / GPU split, A-B-A runs to cancel thermal drift) that found one ultimate floor effect costing <b>73% of the kit\'s GPU time</b>; traced it to overdraw from stacked transparent quads and discarded the ~81% of pixels a stroke can never reach before any noise is evaluated.',
    'Baked a hit-fog pattern into a two-channel BC5 texture, cutting <b>16 texture reads per pixel to 1</b> while keeping edge, color and fade controls live for artists.',
    'Applied 3D math to rendering problems: ray-cylinder <b>interior mapping</b> on a single quad, view-space depth offsets in meters (keeping Early-Z), smooth normals baked into tangents for seam-free shell displacement, and a stencil bit replacing a depth pre-pass.',
    'Built <b>15 artist-facing editor tools</b>, including a no-Play VFX previewer with timeline scrubbing, a node-style viewer for code-shader intermediates, a material usage finder and noise / fog bakers; authored ink textures in Substance Designer and batch-rendered variations with Python.',
])
exp(story, 'PRIMAVIS', '2026', 'Art Direction / Look Development / Character Modeling | thatgamecompany Game Jam, team of 5 | Unity URP / HLSL / WebGL / Maya', [
    'Set the watercolor art direction and turned it into gouache-style material shading plus a <b>0.135 ms</b> bilateral-blur post-process, after rejecting my own Kuwahara filter because it shimmered in motion.',
    'Drove web-build performance: scene renderers cut from <b>75,755 to 40,272</b> by merging foliage meshes, and 141 materials pre-warmed in the first frames to move ~690 ms shader-compile hitches out of play.',
    'Modeled the child, bird and animal characters, and delivered a Maya leaf-card generator the prop artist used to build the spring trees.',
])
exp(story, 'POSEIDON SKATE', 'Sep 2026', 'Technical Art / Shaders / Character Modeling &amp; Rigging | Unity URP / HLSL / C# / Blender / Perforce / Jira', [
    'Built ocean, wave and tornado HLSL shaders with flow noise, domain warping and Voronoi caustics for a rideable procedural water surface, plus a landing-impact splash-ring shader.',
    'Modeled and rigged a low-poly Poseidon (25-bone skeleton) in Blender and integrated it into Unity; worked in Perforce with a multi-discipline team.',
])
exp(story, 'STREET TYPER (SHIPPED ON STEAM)', 'Aug 2026', 'Technical Art / UI / Art | Unity URP / C# / ShaderLab', [
    'Owned the 2D art, UI, hit VFX and feedback for a shipped bilingual typing-combat game; built a reusable UI shader workflow (rounded forms, gradients, shadows, blur, presets) tuned from the Inspector.',
])
exp(story, 'TOO HOT! - TECHNICAL AWARD, 2026 DAEGU-GYEONGBUK GAME JAM', 'Jul 2026', 'Technical Art / Direction | Unity / ShaderLab / VFX', [
    'Built the 2D shadow treatment and pattern-specific VFX, and directed the game\'s architecture through code review across a 130+ task P0-P3 backlog.',
])
exp(story, 'MANZO', 'Sep 2024 - Dec 2025', 'Graphics / Engine Programmer | C++ / OpenGL / GLSL', [
    'Built a custom C++/OpenGL renderer with layer-sorted draw queues and GLSL framebuffer post-processing (bloom, underwater distortion, god rays); profiled and removed redundant per-frame work.',
])
story.append(P('<b>Also:</b> Carboom (Unreal Python art-placement tool from DataAsset parameters, Perforce) · Ruin Forge (Blender Geometry Nodes procedural destruction tool)', foot))

story.append(P('EDUCATION &amp; ADDITIONAL', heading))
story.append(P('<b>B.S. Computer Science in Real-Time Interactive Simulation | Expected May 2028</b>  Keimyung University / DigiPen Institute of Technology | GPA 3.958/4.0 | Teaching Assistant, Game Development Project I (Spring 2025, ~30 students)', foot))

doc = SimpleDocTemplate(str(OUT), pagesize=letter, leftMargin=.58*inch, rightMargin=.58*inch, topMargin=.42*inch, bottomMargin=.38*inch,
                        title='Min Seohyeon - Rendering Technical Artist Resume', author='Min Seohyeon')
doc.build(story)
print(OUT)
