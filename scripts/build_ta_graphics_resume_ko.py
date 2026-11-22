# Korean translation of docs/Resume_TA_Graphics.pdf (Technical Artist | Graphics Programmer).
# Text is translated line for line from the English PDF; fonts and styles come from
# build_activision_resume_ko (Malgun Gothic, same styles as build_resumes.py). Korean-resume
# conventions on top of the English layout: photo, English name and birth date in the header,
# education first, and an awards section.
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.platypus import Image, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

import build_resumes as br
from build_activision_resume_ko import styles_ko, SITE

PHOTO = br.ROOT / "img" / "face.jpg"  # 567x709 ID photo


def header_with_photo(s, role, content_width):
    photo_w = 0.72*inch
    photo = Image(str(PHOTO), width=photo_w, height=photo_w * 709 / 567)
    left = [Paragraph('민서현 <font size="12" color="#6B7280">Seohyeon Min</font>', s["name"]), Paragraph(role, s["role"])]
    right = Paragraph(
        '생년월일 2004.06.05<br/>'
        '<link href="mailto:weare1842@gmail.com">weare1842@gmail.com</link><br/>'
        '<link href="https://github.com/Seohyeon-Min">github.com/Seohyeon-Min</link> | '
        '<link href="https://seohyeon-min.github.io/my_portfolio/">seohyeon-min.github.io/my_portfolio</link><br/>'
        '<link href="https://www.linkedin.com/in/seohyeon-min-781362250/">linkedin.com/in/seohyeon-min</link>', s["contact"])
    gap = 0.14*inch
    t = Table([[photo, left, right]], colWidths=[photo_w + gap, content_width - photo_w - gap - 2.45*inch, 2.45*inch])
    t.setStyle(TableStyle([("VALIGN", (0,0), (-1,-1), "MIDDLE"), ("ALIGN", (2,0), (2,0), "RIGHT"),
                           ("LEFTPADDING",(0,0),(-1,-1),0), ("RIGHTPADDING",(0,0),(-1,-1),0)]))
    return t


def build(path, role, summary, awards, selected, additional, skill_rows, accent):
    s = styles_ko(accent, bullet_size=7.35)
    content_width = 6.6*inch
    doc = SimpleDocTemplate(str(path), pagesize=letter, rightMargin=.55*inch, leftMargin=.55*inch, topMargin=.3*inch, bottomMargin=.1*inch,
                            title="민서현 - 테크니컬 아티스트 이력서", author="Min Seohyeon")
    story = [header_with_photo(s, role, content_width), Spacer(1, 3), br.rule(accent, content_width), Paragraph(summary, s["summary"])]
    story += br.section("학력", s, accent)
    # Double degree: Keimyung first, then DigiPen. Same right-aligned date column as the awards.
    def dated(left, date):
        row = Table([[Paragraph(left, s["small"]), Paragraph(f"<b>{date}</b>", s["meta"])]],
                    colWidths=[content_width - 1.2*inch, 1.2*inch], hAlign="LEFT")
        row.setStyle(TableStyle([("LEFTPADDING",(0,0),(-1,-1),0), ("RIGHTPADDING",(0,0),(-1,-1),0),
                                 ("TOPPADDING",(0,0),(-1,-1),0), ("BOTTOMPADDING",(0,0),(-1,-1),0)]))
        return row
    story += [
        Paragraph("<b>컴퓨터과학 학사 (실시간 인터랙티브 시뮬레이션) · 복수학위(Double Degree)</b> | 2028년 5월 졸업 예정", s["small"]),
        dated("DigiPen Institute of Technology | GPA 3.958/4.0", "2026 – 현재"),
        dated("계명대학교", "2023 – 2025"),
    ]
    story += br.section("수상", s, accent)
    for title, date, text in awards:
        row = Table([[Paragraph(f"<b>{title}</b>", s["small"]), Paragraph(f"<b>{date}</b>", s["meta"])]],
                    colWidths=[content_width - 1.2*inch, 1.2*inch], hAlign="LEFT")
        row.setStyle(TableStyle([("ALIGN", (1,0), (1,0), "RIGHT"), ("LEFTPADDING",(0,0),(-1,-1),0), ("RIGHTPADDING",(0,0),(-1,-1),0),
                                 ("TOPPADDING",(0,0),(-1,-1),0), ("BOTTOMPADDING",(0,0),(-1,-1),0)]))
        story += [row, Paragraph(text, s["small"])]
    story += br.section("기술", s, accent)
    data = [[Paragraph(f"<b>{k}</b>", s["skill"]), Paragraph(v, s["skill"])] for k, v in skill_rows]
    label_w = 1.18*inch
    st = Table(data, colWidths=[label_w, content_width - label_w], hAlign="LEFT")
    st.setStyle(TableStyle([("VALIGN",(0,0),(-1,-1),"TOP"), ("BACKGROUND",(0,0),(0,-1),br.PALE), ("LEFTPADDING",(0,0),(-1,-1),4), ("RIGHTPADDING",(0,0),(-1,-1),4), ("TOPPADDING",(0,0),(-1,-1),1.5), ("BOTTOMPADDING",(0,0),(-1,-1),1.5), ("LINEBELOW",(0,0),(-1,-2),.35,br.LINE)]))
    story.append(st)
    story += br.section("프로젝트", s, accent)
    for p in selected:
        title, date, bullets, url, role_stack, emphasis = (*p, False)[:6]
        story.append(br.project(title, date, bullets, url, role_stack, s, accent, content_width, emphasis))
    story += br.section("추가 프로젝트", s, accent)
    for title, text, url in additional:
        story.append(Paragraph(f"<b>{br.linked_label(title, url, accent, size=6.2)}</b> - {text}", s["small"]))
    doc.build(story)


# Feature list checked against team17_gamejam at the jam's last commit (9335099, 2026-07-24).
# The volume settings came later (2026-08-28), so the pause menu and continue-from-save stand in for "settings".
awards = [
    ("기술상 - 2026 대구경북게임잼 · TOO HOT!", "2026년 7월",
     "10일 제작 기간 안에 목표한 기능(보스 4종, 증강 선택, 자체 제작 이펙트, 게임필, 말풍선 시스템, 시나리오 컷씬, 인트로, "
     "메인 메뉴, 일시정지·이어하기)을 모두 구현해 기술상 수상."),
]

selected = [
    ("CARBOOM", "2026 – 현재 (진행 중)", [
        "우주 배경 행성을 배치하는 아티스트용 Unreal Engine Python 툴 제작. 컨트롤을 DataAsset과 프리셋으로 노출해 아티스트가 코드 수정이나 엔지니어 없이 씬 구도를 반복 조정.",
        "겉보기 크기, 밀도, 군집 같은 구도 의도를 재사용 가능한 배치 컨트롤로 변환해 환경 아트 디렉션과 절차적 콘텐츠 생성을 연결."
    ], SITE + "portfolio_game/09_Carboom.html",
       "게임플레이 프로그래머 / 테크니컬 아트 - 툴 | Unreal Engine / Python / C++ / Perforce / Jira", True),
    ("POSEIDON SKATE", "2026년 9월", [
        "플로우 노이즈, 도메인 워핑, 보로노이 커스틱을 활용한 바다·파도·토네이도 HLSL 셰이더로 플레이어가 탈 수 있는 절차적 수면 구현.",
        "로우폴리 포세이돈 캐릭터를 Blender에서 모델링·리깅(본 25개)하고 FBX로 Unity에 통합.",
        "착지 임팩트용 VFX 스플래시 링 셰이더 제작. 범프마다 랜덤 타이밍과 보로노이 면 디테일 적용."
    ], SITE + "portfolio_game/08_PoseidonSkate.html",
       "테크니컬 아트 / 셰이더 개발 · 캐릭터 모델링 &amp; 리깅 | Unity URP / HLSL / C# / Blender / Jira / Perforce", True),
    ("STREET TYPER", "2026년 8월", [
        "출시된 2개 국어 타이핑 전투 게임의 오리지널 2D 아트, UI 구성, 파티클, 아웃라인, 카메라 셰이크, 히트 VFX, 애니메이션 피드백 담당.",
        "둥근 형태, 그라디언트, 드롭/이너 섀도, 블러, 프리셋, 인스펙터 반복 작업을 지원하는 AI 보조 재사용 UI 셰이더 워크플로우를 명세·평가·디버깅·통합."
    ], SITE + "portfolio_game/06_StreetTyper.html",
       "테크니컬 아트 / UI / 아트 | Unity URP / C# / ShaderLab / Notion", True),
    ("TOO HOT!", "2026년 7월", [
        "게임의 2D 그림자 표현, 패턴별 VFX, UI, 애니메이션, 히트 피드백, 시각적 위계를 제작·통합. 전투 공간 전반에서 그림자가 잘 읽히도록 폭·길이 컨트롤 조정.",
        "GameplayManager와 스테이지별 ScriptableObject 데이터 흐름, 세이브 범위 안전장치, 챕터 선택, 클린 상태 디버그 컨트롤을 명세하고 팀원이 작성한 게임플레이 구현을 리뷰.",
        "아트·테크니컬 아트 실무와 함께 130개 이상의 P0-P3 백로그, 프로그래머 2명 조율, 코드 리뷰, 머지, 최종 비주얼 통합을 병행."
    ], SITE + "portfolio_game/07_TooHot.html",
       "테크니컬 아트 / 비주얼 통합 | Unity / ShaderLab / VFX / Notion", True),
    ("NEW MANZO", "2025년 8월 – 2026년 9월", [
        "지면 레이캐스트와 스텝 아크 모션으로 다리가 여러 개인 보스의 절차적 다리 애니메이션 구현.",
        "레이캐스팅 기반 수중 시야와 포스트 프로세싱으로 분위기 있는 렌더링 구현."
    ], SITE + "portfolio_game/00_NewManzo.html",
       "C# 프로그래머 / 테크니컬 아트 | Unity / C# / Notion", True),
    ("MANZO", "2024년 9월 – 2025년 12월", [
        "레이어 정렬 드로우 큐와 프레임버퍼 기반 포스트 프로세싱 파이프라인(블룸, 수중 왜곡, 갓 레이, 물결, 화면 전환)을 갖춘 커스텀 C++/OpenGL 렌더러 제작.",
        "재사용 가능한 파티클 모션 타입을 구현하고 셰이더·렌더러 기반 시각 효과를 게임플레이 씬에 통합.",
        "심각한 프레임 드롭을 프로파일링해 프레임마다 중복되는 충돌 검사가 원인임을 찾아내고, 반복 작업을 제거해 성능 안정화. 저장소 최다 기여자: 커밋 366개."
    ], SITE + "portfolio_game/01_Manzo.html",
       "그래픽스 / 엔진 프로그래머 | C++ / OpenGL / GLSL / Notion", True),
    ("조교 - 게임 개발 프로젝트 I", "2025년 봄학기", [
        "DigiPen Korea 학생 약 30명의 C++ 구현과 디버깅을 지원하고, 팀 프로젝트에 실행 가능한 기술 피드백 제공."
    ], None, None),
]

additional = [
    ("DRAGON HEAD (아트 스터디)", "스타일라이즈드 드래곤 머리를 베이스 메시부터 최종 렌더까지 스컬프팅·셰이딩·렌더링하며 전통적인 3D 아트 기초를 보여줌.",
     SITE + "portfolio_planning/ArtGallery.html"),
    ("EDGE DRIVE", "Unreal Engine에서 기존 VFX 에셋을 배치·조정하고 Cascade와 Niagara로 기본 수정.",
     SITE + "portfolio_game/02_EdgeDirve.html"),
    ("DOUBLE HIT", "C++ 텍스처/스프라이트 관리, 충돌, GameObject/GameComponent 구조, 공용 엔진 서비스 구현.",
     SITE + "portfolio_game/03_DoubleHit.html"),
    ("BIRD STRIKE", "커스텀 엔진에서 오디오 타임라인 비트 감지, 리듬 동기화 스폰, 동적 공격 분할, 이동, 오리지널 아트/오디오 구현.",
     SITE + "portfolio_game/04_BirdStrike.html"),
]

skills = [
    ("그래픽스 / 툴", "OpenGL, GLSL, Unity URP, ShaderLab, Unreal Engine(Python 에디터 툴, DataAsset 기반 배치 시스템, Cascade/Niagara VFX), "
                    "Blender(모델링, 리깅), RenderDoc; UI 셰이더, 프레임버퍼 포스트 프로세싱, 절차적 애니메이션, C# 에디터 툴 및 프리셋"),
    ("프로그래밍", "C++, C#, C, Python, JavaScript; 객체지향 프로그래밍, 게임플레이/엔진 구조, 디버깅, 성능 프로파일링"),
    ("워크플로우", "Git 브랜치 및 머지 리뷰, Perforce, Jira, GitHub Projects/Issues, Notion, CMake, Visual Studio; 기술 피드백 및 비주얼 통합"),
]

if __name__ == "__main__":
    build(
        br.DOCS / "Resume_TA_Graphics_KO.pdf",
        "테크니컬 아티스트 | 그래픽스 프로그래머",
        "Unity와 C++/OpenGL에서 실시간 비주얼 시스템, 콘텐츠 제작 툴, 재사용 가능한 셰이더 워크플로우를 만드는 테크니컬 아티스트이자 그래픽스 프로그래머입니다. "
        "직접 아트를 통합하는 실무와 렌더링 구현, 절차적 애니메이션, 성능 디버깅을 함께 다룹니다.",
        awards, selected, additional, skills, br.BLUE,
    )
