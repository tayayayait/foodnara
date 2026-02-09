```xml
<?xml version="1.0" encoding="utf-8"?>
<UiUxSpecDocument source="상세서.md">
  <Section level="1">
    <Title>식품안전나라 데이터 수집 운영 대시보드 UI/UX 상세 명세 (v1)</Title>
    <UnorderedList>
      <Item>
        <Text>문서 목적: “식품안전나라 Open API 기반 데이터 수집/정제/엑셀 산출/이메일 전달” 업무를 운영자가 **누락·중복 없이** 매일 확인/제어할 수 있는 웹 어드민 UI의 구현 기준을 정의한다.</Text>
      </Item>
      <Item>
        <Text>대상 사용자: 내부 운영자(Operator), 시스템 관리자(Admin)</Text>
      </Item>
      <Item>
        <Text>언어/로캘: 한국어, 날짜 `YYYY-MM-DD`, 시간 24시간제, 표기 타임존 `Asia/Seoul`</Text>
      </Item>
      <Item>
        <Text>기준 스택: Tailwind CSS + shadcn/ui(React)</Text>
        <UnorderedList>
          <Item>
            <Text>아이콘: Lucide SVG(이모지 아이콘 금지)</Text>
          </Item>
          <Item>
            <Text>테마: Light only</Text>
          </Item>
        </UnorderedList>
      </Item>
    </UnorderedList>
    <HorizontalRule/>
    <Section level="2" number="1">
      <Title>UX 목표/비목표</Title>
      <Section level="3">
        <Title>1.1 목표(필수)</Title>
        <UnorderedList>
          <Item>
            <Text>운영자가 “오늘 생성된 신규/변경 데이터”와 “마지막 실행 결과”를 **30초 내** 파악할 수 있어야 한다.</Text>
          </Item>
          <Item>
            <Text>재실행/다운로드/발송/설정 변경이 **2~3 클릭 이내**로 가능해야 한다.</Text>
          </Item>
          <Item>
            <Text>API Key/수신자/스케줄 변경 등 민감 작업은 **마스킹 + 감사로그**가 남아야 한다.</Text>
          </Item>
          <Item>
            <Text>실패 시 원인(어느 단계에서 실패했는지)과 복구(재실행)가 명확해야 한다.</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>1.2 비목표(명시)</Title>
        <UnorderedList>
          <Item>
            <Text>원천 데이터(업소 정보)의 수동 편집 UI는 제공하지 않는다(읽기/조회/다운로드 중심).</Text>
          </Item>
          <Item>
            <Text>외부 고객용 UI가 아니다(내부 운영 도구).</Text>
          </Item>
        </UnorderedList>
        <HorizontalRule/>
      </Section>
    </Section>
    <Section level="2" number="2">
      <Title>사용자/권한(RBAC)</Title>
      <Section level="3">
        <Title>2.1 역할 정의</Title>
        <UnorderedList>
          <Item>
            <Text>Operator</Text>
            <UnorderedList>
              <Item>
                <Text>실행 결과 조회, 수동 실행(재실행), 엑셀 다운로드, 발송 상태 확인</Text>
              </Item>
              <Item>
                <Text>설정 조회 가능(읽기), 민감 설정(키/스케줄/수신자/템플릿) 수정 불가</Text>
              </Item>
            </UnorderedList>
          </Item>
          <Item>
            <Text>Admin</Text>
            <UnorderedList>
              <Item>
                <Text>Operator 기능 전체</Text>
              </Item>
              <Item>
                <Text>API Key/스케줄/수신자/템플릿/알림 규칙/사용자 관리/감사로그 조회 및 변경 가능</Text>
              </Item>
            </UnorderedList>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>2.2 접근 제어 규칙(필수)</Title>
        <UnorderedList>
          <Item>
            <Text>메뉴 단위로 접근 제어한다.</Text>
          </Item>
          <Item>
            <Text>권한 부족 시:</Text>
            <UnorderedList>
              <Item>
                <Text>페이지 진입은 차단(403 화면)</Text>
              </Item>
              <Item>
                <Text>버튼은 비활성화 + 툴팁 “권한이 필요합니다”</Text>
              </Item>
            </UnorderedList>
          </Item>
        </UnorderedList>
        <HorizontalRule/>
      </Section>
    </Section>
    <Section level="2" number="3">
      <Title>정보구조(IA) / 라우팅</Title>
      <Section level="3">
        <Title>3.1 전역 내비게이션(좌측 사이드바)</Title>
        <UnorderedList>
          <Item>
            <Text>대시보드 `/`</Text>
          </Item>
          <Item>
            <Text>실행 이력 `/runs`</Text>
          </Item>
          <Item>
            <Text>데이터 `/data`</Text>
          </Item>
          <Item>
            <Text>산출물(엑셀) `/exports`</Text>
          </Item>
          <Item>
            <Text>설정 `/settings` (Admin만 편집)</Text>
          </Item>
          <Item>
            <Text>사용자/권한 `/users` (Admin)</Text>
          </Item>
          <Item>
            <Text>감사 로그 `/audit` (Admin)</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>3.2 화면 기본 템플릿(App Shell)</Title>
        <UnorderedList>
          <Item>
            <Text>Left Sidebar + Top Bar + Content 영역의 3단 구조를 기본으로 한다.</Text>
          </Item>
          <Item>
            <Text>모바일(&lt;= 768px)에서는 Sidebar는 Drawer로 전환한다.</Text>
          </Item>
        </UnorderedList>
        <HorizontalRule/>
      </Section>
    </Section>
    <Section level="2" number="4">
      <Title>레이아웃/그리드 규격</Title>
      <Section level="3">
        <Title>4.1 브레이크포인트(Tailwind 기본)</Title>
        <UnorderedList>
          <Item>
            <Text>`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`, `2xl: 1536px`</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>4.2 간격 시스템(필수)</Title>
        <UnorderedList>
          <Item>
            <Text>8pt 기반: 기본 spacing 단위는 4px, 주요 간격은 8/12/16/24/32px 사용</Text>
          </Item>
          <Item>
            <Text>페이지 패딩</Text>
            <UnorderedList>
              <Item>
                <Text>모바일: 좌우 16px</Text>
              </Item>
              <Item>
                <Text>md 이상: 좌우 24px</Text>
              </Item>
            </UnorderedList>
          </Item>
          <Item>
            <Text>섹션 간 간격: 24px(기본), 32px(대시보드 상단 핵심 섹션)</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>4.3 사이드바 규격</Title>
        <UnorderedList>
          <Item>
            <Text>폭: 확장 264px, 축소 72px(아이콘만)</Text>
          </Item>
          <Item>
            <Text>메뉴 아이템 높이: 44px(터치 타깃 기준 충족)</Text>
          </Item>
          <Item>
            <Text>활성 상태: 왼쪽 3px 인디케이터 + 배경 강조(Accent)</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>4.4 Top Bar 규격</Title>
        <UnorderedList>
          <Item>
            <Text>높이: 56px</Text>
          </Item>
          <Item>
            <Text>구성(좌 -&gt; 우)</Text>
            <UnorderedList>
              <Item>
                <Text>현재 페이지 제목(또는 Breadcrumb)</Text>
              </Item>
              <Item>
                <Text>환경 배지(예: PROD/STAGE)</Text>
              </Item>
              <Item>
                <Text>사용자 메뉴(아바타/이름/로그아웃)</Text>
              </Item>
            </UnorderedList>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>4.5 페이지 헤더(Page Header)</Title>
        <UnorderedList>
          <Item>
            <Text>구성: `Title + Description(선택) + Primary Action + Secondary Action`</Text>
          </Item>
          <Item>
            <Text>버튼 배치: 우측 정렬, Primary 1개 원칙</Text>
          </Item>
          <Item>
            <Text>헤더와 본문 사이 구분: `border-b` + 16px padding</Text>
          </Item>
        </UnorderedList>
        <HorizontalRule/>
      </Section>
    </Section>
    <Section level="2" number="5">
      <Title>디자인 토큰(Design Tokens)</Title>
      <Section level="3">
        <Title>5.1 컬러 팔레트(라이트 전용, 구현 기준)</Title>
        <UnorderedList>
          <Item>
            <Text>목표: 대비 4.5:1 이상(본문), 상태 색상은 색만으로 의미 전달 금지(텍스트/아이콘 병행)</Text>
          </Item>
        </UnorderedList>
        <Table>
          <Header>
            <Row>
              <Cell>토큰</Cell>
              <Cell>HEX</Cell>
              <Cell>사용 규칙</Cell>
            </Row>
          </Header>
          <Body>
            <Row>
              <Cell>`bg`</Cell>
              <Cell>`#F7FAF8`</Cell>
              <Cell>앱 전체 배경</Cell>
            </Row>
            <Row>
              <Cell>`surface`</Cell>
              <Cell>`#FFFFFF`</Cell>
              <Cell>카드/모달 배경</Cell>
            </Row>
            <Row>
              <Cell>`surface-muted`</Cell>
              <Cell>`#EEF3F1`</Cell>
              <Cell>테이블 헤더/서브 섹션 배경</Cell>
            </Row>
            <Row>
              <Cell>`text`</Cell>
              <Cell>`#0B1220`</Cell>
              <Cell>기본 본문/타이틀</Cell>
            </Row>
            <Row>
              <Cell>`text-muted`</Cell>
              <Cell>`#475569`</Cell>
              <Cell>보조 설명/메타</Cell>
            </Row>
            <Row>
              <Cell>`border`</Cell>
              <Cell>`#D8E1E2`</Cell>
              <Cell>기본 경계선</Cell>
            </Row>
            <Row>
              <Cell>`primary`</Cell>
              <Cell>`#0B6B59`</Cell>
              <Cell>주요 CTA, 강조</Cell>
            </Row>
            <Row>
              <Cell>`info`</Cell>
              <Cell>`#2563EB`</Cell>
              <Cell>링크/정보 배지</Cell>
            </Row>
            <Row>
              <Cell>`warning`</Cell>
              <Cell>`#B54708`</Cell>
              <Cell>주의/부분 실패</Cell>
            </Row>
            <Row>
              <Cell>`danger`</Cell>
              <Cell>`#DC2626`</Cell>
              <Cell>실패/삭제 등</Cell>
            </Row>
          </Body>
        </Table>
        <Section level="4">
          <Title>상태색 사용 규칙(필수)</Title>
          <UnorderedList>
            <Item>
              <Text>Success는 `primary` 계열을 사용하되 “성공” 텍스트 배지로 명시한다.</Text>
            </Item>
            <Item>
              <Text>Warning/Danger는 “주의/실패” 라벨을 항상 동반한다(색만으로 의미 금지).</Text>
            </Item>
          </UnorderedList>
        </Section>
      </Section>
      <Section level="3">
        <Title>5.2 shadcn/ui 테마 변수(HSL, Source of Truth)</Title>
        <UnorderedList>
          <Item>
            <Text>아래 값을 `globals.css`의 `:root`에 정의한다.</Text>
          </Item>
        </UnorderedList>
        <CodeBlock language="css">:root {
  --background: 140 23% 97%;
  --foreground: 220 49% 8%;

  --card: 0 0% 100%;
  --card-foreground: 220 49% 8%;

  --popover: 0 0% 100%;
  --popover-foreground: 220 49% 8%;

  --primary: 169 81% 23%;
  --primary-foreground: 0 0% 100%;

  --secondary: 160 23% 92%;
  --secondary-foreground: 220 49% 8%;

  --muted: 156 17% 94%;
  --muted-foreground: 215 19% 35%;

  --accent: 163 35% 90%;
  --accent-foreground: 220 49% 8%;

  --destructive: 0 72% 51%;
  --destructive-foreground: 0 0% 100%;

  --border: 186 15% 87%;
  --input: 186 15% 87%;
  --ring: 163 74% 36%;

  --radius: 0.75rem; /* 12px */
}</CodeBlock>
      </Section>
      <Section level="3">
        <Title>5.3 타이포그래피</Title>
        <UnorderedList>
          <Item>
            <Text>기본 폰트: `Pretendard Variable` (fallback: `Noto Sans KR`, `system-ui`)</Text>
          </Item>
          <Item>
            <Text>숫자 가독성: 본문/테이블에 `tabular-nums` 적용</Text>
          </Item>
          <Item>
            <Text>코드/로그 폰트: `ui-monospace` (예: JetBrains Mono)</Text>
          </Item>
        </UnorderedList>
        <Table>
          <Header>
            <Row>
              <Cell>용도</Cell>
              <Cell>크기/줄높이</Cell>
              <Cell>굵기</Cell>
              <Cell>규칙</Cell>
            </Row>
          </Header>
          <Body>
            <Row>
              <Cell>Page Title</Cell>
              <Cell>24/32</Cell>
              <Cell>700</Cell>
              <Cell>페이지 최상단 1개</Cell>
            </Row>
            <Row>
              <Cell>Section Title</Cell>
              <Cell>18/28</Cell>
              <Cell>600</Cell>
              <Cell>카드/섹션 제목</Cell>
            </Row>
            <Row>
              <Cell>Body</Cell>
              <Cell>14/20</Cell>
              <Cell>400</Cell>
              <Cell>기본 본문</Cell>
            </Row>
            <Row>
              <Cell>Caption</Cell>
              <Cell>12/16</Cell>
              <Cell>400</Cell>
              <Cell>보조 설명/메타</Cell>
            </Row>
          </Body>
        </Table>
      </Section>
      <Section level="3">
        <Title>5.4 라운드/섀도우/보더</Title>
        <UnorderedList>
          <Item>
            <Text>Radius</Text>
            <UnorderedList>
              <Item>
                <Text>카드/모달: 12px</Text>
              </Item>
              <Item>
                <Text>입력/버튼: 8px</Text>
              </Item>
            </UnorderedList>
          </Item>
          <Item>
            <Text>Border: 1px, 기본 `border` 토큰 사용</Text>
          </Item>
          <Item>
            <Text>Shadow(절제)</Text>
            <UnorderedList>
              <Item>
                <Text>카드: `shadow-sm` 수준</Text>
              </Item>
              <Item>
                <Text>모달/드로어: `shadow-lg` + Overlay</Text>
              </Item>
            </UnorderedList>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>5.5 모션(필수)</Title>
        <UnorderedList>
          <Item>
            <Text>기본 전환: 150~200ms</Text>
          </Item>
          <Item>
            <Text>Easing: `cubic-bezier(0.2, 0, 0, 1)`</Text>
          </Item>
          <Item>
            <Text>`prefers-reduced-motion` 사용자는 애니메이션 최소화</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>5.6 접근성(필수)</Title>
        <UnorderedList>
          <Item>
            <Text>텍스트 대비: 4.5:1 이상(본문)</Text>
          </Item>
          <Item>
            <Text>포커스 링: 모든 인터랙티브 요소에 명확한 focus-visible</Text>
          </Item>
          <Item>
            <Text>터치 타깃: 최소 44x44px</Text>
          </Item>
        </UnorderedList>
        <HorizontalRule/>
      </Section>
    </Section>
    <Section level="2" number="6">
      <Title>컴포넌트 규격(구현 기준)</Title>
      <Section level="3">
        <Title>6.1 버튼(Button)</Title>
        <UnorderedList>
          <Item>
            <Text>높이: `sm 32px`, `md 40px(기본)`, `lg 48px`</Text>
          </Item>
          <Item>
            <Text>패딩(기본 md): `px 16`, 아이콘 포함 시 좌우 12~14px로 조정</Text>
          </Item>
          <Item>
            <Text>폰트: 14px / 500</Text>
          </Item>
          <Item>
            <Text>로딩: 좌측 스피너 + 텍스트 유지(레이아웃 점프 금지)</Text>
          </Item>
          <Item>
            <Text>금지: hover 시 scale로 레이아웃 변형(미세한 색/그림자 변화만)</Text>
          </Item>
        </UnorderedList>
        <Table>
          <Header>
            <Row>
              <Cell>Variant</Cell>
              <Cell>용도</Cell>
              <Cell>스타일 규칙</Cell>
            </Row>
          </Header>
          <Body>
            <Row>
              <Cell>Primary</Cell>
              <Cell>“수동 실행”, “다운로드”, “저장”</Cell>
              <Cell>`primary` 배경 + 흰 글씨</Cell>
            </Row>
            <Row>
              <Cell>Secondary</Cell>
              <Cell>덜 중요한 보조 액션</Cell>
              <Cell>중립 배경 + 보더</Cell>
            </Row>
            <Row>
              <Cell>Ghost</Cell>
              <Cell>테이블 행 액션/툴바</Cell>
              <Cell>배경 없음 + hover에서만 surface 강조</Cell>
            </Row>
            <Row>
              <Cell>Destructive</Cell>
              <Cell>“삭제/키 회전”</Cell>
              <Cell>`danger` 배경 + 흰 글씨</Cell>
            </Row>
            <Row>
              <Cell>Link</Cell>
              <Cell>텍스트 링크</Cell>
              <Cell>`info` 계열 + underline on hover</Cell>
            </Row>
          </Body>
        </Table>
      </Section>
      <Section level="3">
        <Title>6.2 입력(Input)</Title>
        <UnorderedList>
          <Item>
            <Text>높이: 40px(기본)</Text>
          </Item>
          <Item>
            <Text>라벨: 12px/600, 입력 상단 6px 간격</Text>
          </Item>
          <Item>
            <Text>에러: border를 `danger`로, 하단 helper 텍스트로 원인 명시</Text>
          </Item>
          <Item>
            <Text>Placeholder는 `text-muted`보다 더 옅게(본문 대비 방해 금지)</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>6.3 카드(Card)</Title>
        <UnorderedList>
          <Item>
            <Text>기본 패딩: 16px</Text>
          </Item>
          <Item>
            <Text>카드 헤더/본문/푸터 구조</Text>
          </Item>
          <Item>
            <Text>메트릭 카드(대시보드):</Text>
            <UnorderedList>
              <Item>
                <Text>값(숫자): 24px/700, `tabular-nums`</Text>
              </Item>
              <Item>
                <Text>라벨: 12px/600</Text>
              </Item>
              <Item>
                <Text>보조: 전일 대비/최근 갱신 시각(캡션)</Text>
              </Item>
            </UnorderedList>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>6.4 테이블(Data Table)</Title>
        <UnorderedList>
          <Item>
            <Text>헤더 고정(sticky) 가능</Text>
          </Item>
          <Item>
            <Text>행 높이: 44px</Text>
          </Item>
          <Item>
            <Text>정렬/필터:</Text>
            <UnorderedList>
              <Item>
                <Text>정렬은 헤더 클릭 + 방향 아이콘</Text>
              </Item>
              <Item>
                <Text>필터는 상단 Filter Bar에서 일괄 제공(테이블 내부에 흩뿌리지 않음)</Text>
              </Item>
            </UnorderedList>
          </Item>
          <Item>
            <Text>상태 컬럼은 Badge로 표현(텍스트 포함)</Text>
          </Item>
          <Item>
            <Text>빈 상태(Empty): “해당 조건의 데이터가 없습니다” + 조건 초기화 버튼 제공</Text>
          </Item>
        </UnorderedList>
        <Paragraph>권장 컬럼(예시: 실행 이력)</Paragraph>
        <UnorderedList>
          <Item>
            <Text>실행ID, 시작시각, 소요시간, 결과(성공/부분실패/실패), 신규건수, 변경건수, 엑셀파일, 이메일상태, 실행자, 액션(상세/재실행)</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>6.5 배지(Badge)</Title>
        <UnorderedList>
          <Item>
            <Text>최소 높이 24px, 좌우 패딩 8px</Text>
          </Item>
          <Item>
            <Text>텍스트는 항상 포함(색만으로 의미 금지)</Text>
          </Item>
          <Item>
            <Text>예: `성공`, `실패`, `부분실패`, `발송완료`, `발송대기`</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>6.6 모달(Modal)</Title>
        <UnorderedList>
          <Item>
            <Text>Overlay: black 40% (`rgba(0,0,0,0.4)`)</Text>
          </Item>
          <Item>
            <Text>크기:</Text>
            <UnorderedList>
              <Item>
                <Text>`sm 360px`, `md 520px(기본)`, `lg 720px`, `xl 920px`</Text>
              </Item>
            </UnorderedList>
          </Item>
          <Item>
            <Text>최대 높이: 80vh, 본문 scroll</Text>
          </Item>
          <Item>
            <Text>포커스 트랩/ESC 닫기/오버레이 클릭 닫기 지원</Text>
          </Item>
          <Item>
            <Text>푸터 버튼 정렬: 우측(Secondary -&gt; Primary 순)</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>6.7 드로어/시트(Drawer/Sheet)</Title>
        <UnorderedList>
          <Item>
            <Text>Run 상세/레코드 상세는 우측 Sheet로 제공(컨텍스트 유지)</Text>
          </Item>
          <Item>
            <Text>폭: 480px(기본), 640px(로그 상세 필요 시)</Text>
          </Item>
          <Item>
            <Text>내부 탭: `요약 / 단계 / 로그 / 파일 / 이메일`</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>6.8 토스트(Toast)</Title>
        <UnorderedList>
          <Item>
            <Text>위치: 우상단</Text>
          </Item>
          <Item>
            <Text>지속 시간: 성공 3초, 경고 5초, 실패는 사용자가 닫을 때까지 또는 8초</Text>
          </Item>
          <Item>
            <Text>토스트에는 “무엇이 완료/실패했는지” 문장 포함</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>6.9 로딩/스켈레톤(필수)</Title>
        <UnorderedList>
          <Item>
            <Text>테이블 로딩: 행 8~10개 스켈레톤</Text>
          </Item>
          <Item>
            <Text>카드 로딩: 라벨/값 스켈레톤</Text>
          </Item>
          <Item>
            <Text>버튼 로딩: disable + spinner</Text>
          </Item>
        </UnorderedList>
        <HorizontalRule/>
      </Section>
    </Section>
    <Section level="2" number="7">
      <Title>화면별 상세 스펙</Title>
      <Section level="3">
        <Title>7.1 대시보드 `/`</Title>
        <Paragraph>목표: “오늘의 데이터/실행 상태” 즉시 파악</Paragraph>
        <Paragraph>구성(상단 -&gt; 하단)</Paragraph>
        <UnorderedList>
          <Item>
            <Text>메트릭 카드 4개(2x2, lg 이상 4열)</Text>
            <UnorderedList>
              <Item>
                <Text>`오늘 신규`, `오늘 변경`, `마지막 실행 결과`, `엑셀/발송 상태`</Text>
              </Item>
            </UnorderedList>
          </Item>
          <Item>
            <Text>최근 실행(테이블, 최신 10건)</Text>
          </Item>
          <Item>
            <Text>알림/이슈(실패/부분실패/발송 실패 항목 강조)</Text>
          </Item>
        </UnorderedList>
        <Paragraph>주요 액션</Paragraph>
        <UnorderedList>
          <Item>
            <Text>Operator: “수동 실행”, “오늘 엑셀 다운로드”</Text>
          </Item>
          <Item>
            <Text>Admin: “수동 실행”, “설정으로 이동”</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>7.2 실행 이력 `/runs`</Title>
        <UnorderedList>
          <Item>
            <Text>기본 필터 바(상단 고정 권장)</Text>
            <UnorderedList>
              <Item>
                <Text>기간(날짜 범위), 결과(전체/성공/부분실패/실패), 실행자, 발송상태</Text>
              </Item>
            </UnorderedList>
          </Item>
          <Item>
            <Text>테이블: 실행 목록</Text>
          </Item>
          <Item>
            <Text>Row 클릭: Run 상세 Sheet 오픈</Text>
          </Item>
        </UnorderedList>
        <Paragraph>Run 상세 Sheet</Paragraph>
        <UnorderedList>
          <Item>
            <Text>요약 카드: 시작/종료/소요/결과/신규/변경/파일/발송</Text>
          </Item>
          <Item>
            <Text>단계(Timeline)</Text>
            <UnorderedList>
              <Item>
                <Text>API 수집 -&gt; 정제 -&gt; 변경분 산출 -&gt; 엑셀 생성 -&gt; 이메일 발송</Text>
              </Item>
            </UnorderedList>
          </Item>
          <Item>
            <Text>로그 뷰어</Text>
            <UnorderedList>
              <Item>
                <Text>monospace, 줄번호, 검색, 복사</Text>
              </Item>
            </UnorderedList>
          </Item>
          <Item>
            <Text>파일</Text>
            <UnorderedList>
              <Item>
                <Text>다운로드 버튼, 파일 해시/생성시각 표시</Text>
              </Item>
            </UnorderedList>
          </Item>
          <Item>
            <Text>이메일</Text>
            <UnorderedList>
              <Item>
                <Text>수신자, 제목, 발송 결과, 재발송(권한에 따라)</Text>
              </Item>
            </UnorderedList>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>7.3 데이터 `/data`</Title>
        <UnorderedList>
          <Item>
            <Text>탭: `신규` / `변경`</Text>
          </Item>
          <Item>
            <Text>필터: 날짜, 시/도, 업종(가능하면), 키워드(상호/주소/식별번호)</Text>
          </Item>
          <Item>
            <Text>테이블: 레코드 목록</Text>
          </Item>
          <Item>
            <Text>Row 클릭: 레코드 상세 Sheet</Text>
            <UnorderedList>
              <Item>
                <Text>기본 정보, 영업신고 정보, 사업자등록 정보, 변경 이력(변경 탭일 때)</Text>
              </Item>
            </UnorderedList>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>7.4 산출물 `/exports`</Title>
        <UnorderedList>
          <Item>
            <Text>테이블: 파일명, 생성시각, 범위(날짜), 행 수, 생성 결과, 다운로드</Text>
          </Item>
          <Item>
            <Text>파일이 없는 날: Empty 상태 + “필터 초기화”</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>7.5 설정 `/settings` (Admin)</Title>
        <UnorderedList>
          <Item>
            <Text>섹션 카드로 구분</Text>
            <UnorderedList>
              <Item>
                <Text>API Key</Text>
                <UnorderedList>
                  <Item>
                    <Text>마스킹(마지막 4자리만), 복사 버튼, 키 회전(Destructive + 확인 모달)</Text>
                  </Item>
                </UnorderedList>
              </Item>
              <Item>
                <Text>스케줄</Text>
                <UnorderedList>
                  <Item>
                    <Text>평일 오전 실행 시간 설정, “다음 실행 예정 시각” 미리보기</Text>
                  </Item>
                </UnorderedList>
              </Item>
              <Item>
                <Text>이메일</Text>
                <UnorderedList>
                  <Item>
                    <Text>발신자/수신자 관리(추가/삭제 모달), 발송 실패 알림 규칙</Text>
                  </Item>
                </UnorderedList>
              </Item>
              <Item>
                <Text>엑셀 템플릿(형식)</Text>
                <UnorderedList>
                  <Item>
                    <Text>필드 매핑 표, 샘플 프리뷰(예시 5행)</Text>
                  </Item>
                </UnorderedList>
              </Item>
            </UnorderedList>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>7.6 사용자/권한 `/users` (Admin)</Title>
        <UnorderedList>
          <Item>
            <Text>사용자 목록, 역할 변경, 비활성화</Text>
          </Item>
          <Item>
            <Text>변경 시 감사로그 남김</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>7.7 감사 로그 `/audit` (Admin)</Title>
        <UnorderedList>
          <Item>
            <Text>민감 이벤트(키/수신자/스케줄/권한 변경, 수동 실행) 중심</Text>
          </Item>
          <Item>
            <Text>필터: 기간, 이벤트 타입, 수행자</Text>
          </Item>
        </UnorderedList>
        <HorizontalRule/>
      </Section>
    </Section>
    <Section level="2" number="8">
      <Title>오류/예외/피드백 규칙</Title>
      <Section level="3">
        <Title>8.1 오류 표준</Title>
        <UnorderedList>
          <Item>
            <Text>사용자 액션 실패: 토스트 + 해당 영역에 인라인 에러(가능하면)</Text>
          </Item>
          <Item>
            <Text>시스템 실패(수집/정제 단계): Run 상세에 “어느 단계에서 실패했는지”를 최상단에 표시</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>8.2 확인(Confirm) 모달 적용 대상(필수)</Title>
        <UnorderedList>
          <Item>
            <Text>API Key 회전</Text>
          </Item>
          <Item>
            <Text>수신자 삭제</Text>
          </Item>
          <Item>
            <Text>수동 실행(중복 실행 위험이 있는 경우)</Text>
            <UnorderedList>
              <Item>
                <Text>이미 진행 중일 때: “현재 실행 중(시작시각 …). 새 실행을 시작할까요?” 경고</Text>
              </Item>
            </UnorderedList>
          </Item>
        </UnorderedList>
        <HorizontalRule/>
      </Section>
    </Section>
    <Section level="2" number="9">
      <Title>접근성/품질 체크리스트(필수)</Title>
      <UnorderedList>
        <Item>
          <Text>키보드만으로 주요 흐름(필터 -&gt; 테이블 -&gt; 상세 Sheet -&gt; 다운로드) 수행 가능</Text>
        </Item>
        <Item>
          <Text>모든 아이콘 버튼에 `aria-label`</Text>
        </Item>
        <Item>
          <Text>포커스 링이 모든 인터랙티브 요소에서 보임</Text>
        </Item>
        <Item>
          <Text>최소 터치 타깃 44px</Text>
        </Item>
        <Item>
          <Text>대비 4.5:1 이상(본문), 상태는 텍스트로도 표현</Text>
        </Item>
        <Item>
          <Text>375px / 768px / 1024px / 1440px 뷰포트에서 레이아웃 깨짐 없음</Text>
        </Item>
        <Item>
          <Text>hover로 레이아웃 변형(scale) 없음</Text>
        </Item>
        <Item>
          <Text>이모지 아이콘 사용 금지(SVG만)</Text>
        </Item>
      </UnorderedList>
      <HorizontalRule/>
    </Section>
    <Section level="2" number="10">
      <Title>구현 매핑(가이드)</Title>
      <Section level="3">
        <Title>10.1 shadcn/ui 컴포넌트 매핑</Title>
        <UnorderedList>
          <Item>
            <Text>Button: `Button`</Text>
          </Item>
          <Item>
            <Text>Input/Label: `Input`, `Label`, `Form` 계열(React Hook Form 사용 시)</Text>
          </Item>
          <Item>
            <Text>Modal: `Dialog`</Text>
          </Item>
          <Item>
            <Text>Drawer/Sheet: `Sheet`</Text>
          </Item>
          <Item>
            <Text>Tabs: `Tabs`</Text>
          </Item>
          <Item>
            <Text>Toast: `Sonner` 또는 shadcn toast 패턴</Text>
          </Item>
          <Item>
            <Text>Table: shadcn Table + TanStack Table 권장(정렬/필터/페이지네이션)</Text>
          </Item>
          <Item>
            <Text>Badge: `Badge`</Text>
          </Item>
          <Item>
            <Text>Tooltip: `Tooltip`</Text>
          </Item>
          <Item>
            <Text>Alert: `Alert`</Text>
          </Item>
        </UnorderedList>
      </Section>
      <Section level="3">
        <Title>10.2 z-index 스케일(규칙)</Title>
        <UnorderedList>
          <Item>
            <Text>Header/Sticky: 10</Text>
          </Item>
          <Item>
            <Text>Dropdown/Popover: 30</Text>
          </Item>
          <Item>
            <Text>Sheet: 40</Text>
          </Item>
          <Item>
            <Text>Modal(Dialog): 50</Text>
          </Item>
          <Item>
            <Text>Toast: 60</Text>
          </Item>
        </UnorderedList>
        <HorizontalRule/>
      </Section>
    </Section>
    <Section level="2" label="2)">
      <Title>공개 인터페이스/타입 변경</Title>
      <UnorderedList>
        <Item>
          <Text>이번 작업은 UI/UX 문서 정의 작업이므로 코드 수준의 공개 API/타입 변경은 없음.</Text>
        </Item>
      </UnorderedList>
    </Section>
    <Section level="2" label="3)">
      <Title>검증(테스트/리뷰) 시나리오</Title>
      <UnorderedList>
        <Item>
          <Text>반응형: 375/768/1024/1440에서 Sidebar/Sheet/Modal 겹침 및 스크롤 동작 확인</Text>
        </Item>
        <Item>
          <Text>접근성: 키보드 탭 이동, focus-visible, aria-label, 색 대비 확인</Text>
        </Item>
        <Item>
          <Text>운영 플로우: “대시보드 -&gt; 수동 실행 -&gt; Run 상세 -&gt; 엑셀 다운로드 -&gt; 발송 상태 확인” 완주</Text>
        </Item>
        <Item>
          <Text>오류 플로우: 실패 Run 상세에서 실패 단계가 최상단에 노출되는지 확인</Text>
        </Item>
        <Item>
          <Text>보안/권한: Operator가 settings 편집 불가, Admin만 키 회전 가능, 민감 값 마스킹 확인</Text>
        </Item>
      </UnorderedList>
    </Section>
    <Section level="2" label="4)">
      <Title>가정/기본값</Title>
      <UnorderedList>
        <Item>
          <Text>기존 브랜드 가이드(로고/컬러/폰트)가 없다고 가정하고, 공공/운영형에 어울리는 “저채도 뉴트럴 + 안전 그린” 팔레트로 고정했다.</Text>
        </Item>
        <Item>
          <Text>원천 데이터 수동 편집은 제공하지 않고 조회/다운로드/재실행/설정 중심으로 설계했다.</Text>
        </Item>
      </UnorderedList>
    </Section>
  </Section>
</UiUxSpecDocument>
```
