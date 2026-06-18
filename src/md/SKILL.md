---
name: Premium Glassmorphism Web Design System
description: 빛의 질감과 노이즈 오버레이를 극대화한 세련되고 입체적인 프리미엄 글래스모피즘(Glassmorphism) UI 디자인 가이드
---

# � Premium Glassmorphism Web Design System

> **"빛의 산란과 질감(Noise)의 대비로 완성하는 깊이 있고 감각적인 프리미엄 웹 경험"**

본 문서(SKILL)는 기존 글래스모피즘을 고도화하여, ERP 및 대시보드와 같은 복잡한 비즈니스 UI에서도 높은 가독성과 압도적인 UI 퀄리티(고급스러움)를 일관성 있게 유지하기 위한 실무 구축 원칙(Design System)을 정의합니다.

---

## 1. Core Philosophy (핵심 철학)

프리미엄 글래스모피즘은 단순한 반투명함(opacity)을 넘어, **'빛(Light)'과 '공간감(Spatial Depth)'** 을 섬세하게 조율하는 것이 핵심입니다.

* **Ambient Light & Vividness (주변광과 생동감):** 단색의 정적인 배경을 절대 피하십시오. 크고 부드러운 다채로운 빛(Orb)이 은은하게 퍼지거나 떠다니는 애니메이션(Ambient glow)을 통해 유리 뒤의 공간이 살아 숨 쉬도록 합니다.
* **Texture Contrast (질감의 대비):** 배경 전체에 미세한 노이즈(Noise) 필터 오버레이를 깔아 매트(Matte)한 질감을 주어, 그 위에 올라가는 매끄럽고 투명한 유리 패널과의 '물리적인 질감 대비'를 뚜렷하게 극대화합니다.
* **Micro-Interactions (미세한 상호작용):** 요소에 마우스를 올릴 때 스쳐 지나가는 빛(Sweep), 누를 때 파고드는 음각(Inset Shadow) 등 유리의 반사적 속성을 인터랙션으로 구현합니다.

---

## 2. Design Tokens (프리미엄 CSS 변수)

디자인의 일관성과 고급스러움을 통제하기 위해 아래의 프리미엄 CSS 토큰(CSS Variables)을 최상위(`:root`)에 선언하여 엄격히 규격화합니다.

| 분류 | 속성명 | CSS 변수 예시 / 권장 수치 | 설명 |
| :--- | :--- | :--- | :--- |
| **Blur** | `--glass-blur` | `blur(32px)` ~ `blur(40px)` | 기존보다 훨씬 강력한 블러 효과를 주어 배경을 우아하고 묵직하게 뭉갭니다. |
| **Border** | `--glass-border` | `1px solid rgba(255, 255, 255, 0.12)` | 유리의 기본이 되는 얇고 매끄러운 바운더리 테두리 |
| **Highlight**| `--glass-border-light` | `1px solid rgba(255, 255, 255, 0.25)` | 상단/좌측 모서리에 집중적으로 넣는 빛 반사 하이라이트 |
| **Shadow** | `--glass-shadow` | `0 24px 40px -8px rgba(0, 0, 0, 0.3)` | 요소가 공중에 높이 떠 있는 듯한 넓고 묵직한 그림자 |
| **Surface** | `--glass-surface-base` | `rgba(18, 22, 33, 0.4)` | 메인 레이아웃 바탕색 (공간의 무게감을 잡는 다크 틴트) |
| **Surface** | `--glass-surface-card` | `rgba(255, 255, 255, 0.03)` | 카드/위젯 (투명도를 극도로 낮추어 은은하게 덧댐) |
| **Input** | `--glass-surface-input`| `rgba(0, 0, 0, 0.2)` | 안으로 입체적으로 가장 깊숙이 파인 느낌을 주는 입력창 배경 |

---

## 3. UI Component Guidelines (요소별 고도화 가이드)

### 🧊 3.1. Layout & Hierarchy (다중 레이어 구조)
1. **메인 컨테이너 (Layer 1):** 화면의 가장 넓은 영역을 덮는 뼈대는 `--glass-surface-base`와 강력한 `--glass-blur`를 적용하여 큰 공간을 구획합니다. 모서리(border-radius)는 `24px` 이상의 둥근 값을 주어 부드러움을 극대화합니다.
2. **카드 및 위젯 (Layer 2):** 메인 컨테이너 내부의 요소들에는 블러(backdrop-filter) 속성을 중복 적용하지 않습니다(성능 및 가독성 저하 방지). 극도로 낮은 투명도(`0.03~0.05`)의 흰색 배경과 얇은 테두리, 그리고 그림자(`box-shadow`) 표면 단차만으로 층(Layer)을 물리적으로 분리합니다.

### � 3.2. Inputs & Controls (입력 폼)
* **음각 디테일:** Input 필드는 `box-shadow: inset 0 2px 6px rgba(0,0,0,0.2)`를 통해 안으로 파인 파생 구조(Inset)를 만듭니다. 포커스(Focus) 시에는 은은한 브랜드/액센트 컬러의 그림자 라인(Glow)이 감싸도록 하여 시선을 유도합니다.
* **상단 테두리 어둡게 제어:** Input의 윗부분 경계선(`border-top`)을 의도적으로 어둡게 처리(`rgba(0,0,0,0.3)`)하여, 빛을 받지 못하는 유리의 내부 음영을 현실적으로 렌더링합니다.

### ✨ 3.3. Buttons (버튼 디자인 & 빛 반사 상호작용)
* 메인 행동 유도 버튼(CTA)은 클릭 어포던스(Affordance)를 높이기 위해 호버 시 살짝 떠오르는 애니메이션(`transform: translateY(-2px)`)과 그림자 증폭을 부여합니다.
* CSS `::before` 가상 요소를 활용하여 **강렬한 빛 번짐(Sweep) 효과**를 반드시 추가합니다. 호버 시 버튼 표면을 밝은 빛(`linear-gradient`)이 사선(`transform: skewX(-20deg)`)으로 빠르게 쓸고 지나가는 고급스러운 애니메이션이 수반되어야 합니다.

---

## 4. Accessibility & Typography (가독성과 서체 규약)

아무리 화려한 프리미엄 UI라도 정보 전달의 본질을 해쳐서는 안 됩니다. 아래 타이포그래피 규칙을 따르십시오.

* **프리미엄 폰트 사용:** `Pretendard Variable` 등 영문/국문 두께(Weight) 조절이 매우 섬세하게 가능한 웹 폰트를 사용하여 정보의 위계를 명확히 구분합니다. 뭉뚝한 시스템 기본 폰트로 타협하지 마십시오.
* **텍스트 위계 분리:** 
  * 타이틀 및 핵심 텍스트(h1, h2): 불투명하게 처리하거나 텍스트 겉면에 부드러운 그라디언트 텍스트 마스크(`-webkit-text-fill-color: transparent`)를 입혀 강조합니다.
  * 보조 설명 텍스트(p, label): 화이트 투명도 `rgba(255, 255, 255, 0.6)` (Secondary text) 또는 `0.4` (Tertiary text)로 설정해 시각적 부담을 대폭 줄입니다.
* **우회 대책 (Fallbacks):** `backdrop-filter: blur(...)` 속성을 렌더링하지 못하는 구형/저성능 브라우저 진입을 대비해, 단단하고 짙은 솔리드 컬러(`#1e293b` 계향 등)로 바탕을 칠하도록 `@supports not (backdrop-filter: blur(10px))` 미디어 쿼리를 반드시 작성하여 레이아웃 붕괴를 사전에 차단합니다.

---
*Document formulated for Next-Generation Premium Web Applications.*
