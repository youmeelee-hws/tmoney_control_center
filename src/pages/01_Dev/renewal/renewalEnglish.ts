// 관제 리뉴얼 화면 초안의 영어 문구. 한국어 문구가 열쇠이고, 여기에 없는 문구는 한국어 그대로 보인다.
// 게이트 이름, 계정 이름처럼 사용자가 정하는 값은 번역하지 않는다.

export const ENGLISH: Record<string, string> = {
  // 헤더와 메뉴
  '운영 관제': 'Operations Console',
  '화면 초안 · 가짜 데이터': 'Draft screens · mock data',
  '시험용 계정': 'Test account',
  '개발자 작업 공간으로': 'Back to developer space',
  '사이드 메뉴': 'Side menu',
  언어: 'Language',
  '화면 색': 'Theme',
  밝게: 'Light',
  어둡게: 'Dark',
  '실시간 감시': 'Live Monitoring',
  '이력 조회': 'History',
  '통계 분석': 'Analytics',
  자원: 'Resources',
  '자원 구성도': 'Resource Map',
  게이트: 'Gate',
  '엣지 장치': 'Edge device',
  엔진: 'Engine',
  '엣지 장치 접속 키': 'Edge device access key',
  '계정 관리': 'Accounts',
  유지보수: 'Maintenance',
  '{role} 권한으로는 볼 수 없는 화면': 'Not available to the {role} role',
  '아직 만들지 않은 화면': 'This screen has not been built yet',

  // 권한과 상태
  관리자: 'Administrator',
  엔지니어: 'Engineer',
  감독자: 'Supervisor',
  운영자: 'Operator',
  '사용 중': 'In use',
  '사용 중|계정': 'Active',
  '중지|상태': 'Stopped',
  '사용 중지': 'Disabled',
  '사용 중지|동작': 'Disable',
  '게이트|목록': 'Gates',
  '설치 중': 'Installing',
  연결됨: 'Connected',
  실패: 'Failed',
  성공: 'Succeeded',
  '운영 엔진': 'Production engine',
  '개발 엔진': 'Development engine',
  '실행 중': 'Running',
  중지: 'Stop',
  실행: 'Start',
  없음: 'None',
  저장됨: 'Saved',
  대기: 'Waiting',
  완료: 'Done',
  '진행 중': 'In progress',

  // 공통 버튼과 표
  취소: 'Cancel',
  추가: 'Add',
  저장: 'Save',
  삭제: 'Delete',
  닫기: 'Close',
  확인: 'Acknowledge',
  만들기: 'Create',
  복사: 'Copy',
  이름: 'Name',
  상태: 'Status',
  권한: 'Role',
  종류: 'Type',
  유형: 'Kind',
  일시: 'Time',
  누가: 'By',
  결과: 'Result',
  내용: 'Details',
  상세: 'Details',
  '{count}개': '{count}',
  '{count}건': '{count}',
  '{count}명': '{count}',
  '버전 {version}': 'v{version}',
  버전: 'Version',

  // 내려보내기 표현
  내려보내기: 'Deliver',
  '내려보내는 중': 'Delivering',
  전달됨: 'Delivered',
  '전달 필요': 'Delivery needed',
  '내려보낸 이력': 'Delivery history',

  // 가짜 데이터 중 시스템이 만든 값
  '기본 설정': 'Default',
  '게이트 등록 때 생김': 'Created with the gate',
  '엣지 장치 검증에서 멈춤': 'Stopped at edge device validation',
  '엣지 장치 검증에서 멈춤: 카메라 존 좌표가 화면 범위를 벗어남':
    'Stopped at edge device validation: a camera zone lies outside the frame',
  무임승차: 'Fare evasion',
  교통약자: 'Mobility',
  '혼잡 LV2': 'Crowding LV2',
  '혼잡 LV{level}': 'Crowding LV{level}',
  '결제 없이 통과': 'Passed without payment',
  '시각장애인 통과': 'Visually impaired passenger passed',
  '휠체어 사용자 통과': 'Wheelchair user passed',
  '앞사람을 따라 통과': 'Followed the person ahead through the gate',
  '게이트 앞 대기 인원 증가': 'More people waiting in front of the gate',
  '{name} 복사본': '{name} copy',
  '{name} 복사본 {number}': '{name} copy {number}',

  // 계정 관리
  '계정을 고르면 권한 변경, 사용 중지, 삭제를 할 수 있습니다.':
    'Select an account to change its role, disable it, or delete it.',
  계정: 'Accounts',
  '권한 변경': 'Change role',
  '다시 사용': 'Enable',
  '계정 추가': 'Add account',
  아이디: 'Login ID',
  '마지막 접속': 'Last sign-in',
  '만든 날': 'Created',
  '지금 쓰는 계정': 'Current account',
  '권한별로 보이는 메뉴': 'Menus by role',
  '사이드 메뉴 구성 그대로': 'Same as the side menu',
  메뉴: 'Menu',
  '비밀번호를 정하는 단계는 이 초안에 없습니다.':
    'Setting a password is not part of this draft.',
  '예: 운영자 B': 'e.g. 운영자 B',
  '예: operator02': 'e.g. operator02',
  '계정 사용 중지': 'Disable account',
  '{name}({id}) 계정을 사용 중지합니다. 다시 사용으로 되돌릴 수 있습니다.':
    'Disable the account {name} ({id}). You can enable it again later.',
  '계정 삭제': 'Delete account',
  '{name}({id}) 계정을 삭제합니다.': 'Delete the account {name} ({id}).',
  '계정을 찾을 수 없습니다.': 'Account not found.',
  '사용 중지된 계정으로는 들어갈 수 없습니다.':
    'A disabled account cannot sign in.',
  '이름을 입력하세요.': 'Enter a name.',
  '아이디는 영문, 숫자, 마침표, 밑줄, 붙임표로 4자 이상 20자 이하로 입력하세요.':
    'Use 4 to 20 letters, digits, periods, underscores, or hyphens for the login ID.',
  '이미 있는 아이디입니다.': 'That login ID already exists.',
  '지금 쓰고 있는 계정은 권한을 바꿀 수 없습니다.':
    'You cannot change the role of the account you are using.',
  '지금 쓰고 있는 계정은 사용 중지할 수 없습니다.':
    'You cannot disable the account you are using.',
  '지금 쓰고 있는 계정은 삭제할 수 없습니다.':
    'You cannot delete the account you are using.',

  // 자원 구성도
  '도형을 누르면 오른쪽에 상세가 나오고, “+”를 누르면 자원을 추가합니다. 빈 곳을 누르면 상세가 닫힙니다.':
    'Select a shape to see its details on the right, or “+” to add a resource. Select an empty area to close the details.',
  역: 'Station',
  '게이트에 연결되지 않은 엣지 장치': 'Edge device not connected to a gate',
  '실행 중인 엔진': 'Running engine',
  '중지된 엔진': 'Stopped engine',
  '자원 추가': 'Add resource',
  'gate configuration 개수': 'Number of gate configurations',
  'gate configuration {count}개': '{count} gate configurations',
  '게이트 추가': 'Add gate',
  '엣지 장치 추가': 'Add edge device',
  '엔진 추가': 'Add engine',
  '게이트에 연결되지 않음': 'Not connected to a gate',
  '역 {name}': 'Station {name}',
  '게이트 {name}': 'Gate {name}',
  '엣지 장치 {name}': 'Edge device {name}',
  '엔진 {name}': 'Engine {name}',
  '자원 상세': 'Resource details',
  '상세 닫기': 'Close details',
  '구성도에서 자원을 고르면 여기에 상세가 나옵니다.':
    'Select a resource on the map to see its details here.',
  '역 ID': 'Station ID',
  '관제 접속 주소': 'Console address',
  '{count}개 (실행 중 {running}개)': '{count} ({running} running)',
  '게이트 번호': 'Gate number',
  '게이트 이름': 'Gate name',
  'TP 단말 주소': 'TP terminal address',
  'TP 단말 포트': 'TP terminal port',
  '연결된 엣지 장치': 'Connected edge device',
  '등록된 엔진': 'Registered engines',
  '{count}개 · 목록 보기 ›': '{count} · View list ›',
  '{name} · 목록 보기 ›': '{name} · View list ›',
  '장치 이름': 'Device name',
  '장치 주소': 'Device address',
  'SSH 포트': 'SSH port',
  'SSH 계정': 'SSH account',
  '연결 상태': 'Connection',
  '연결된 게이트': 'Connected gate',
  '게이트 연결 해제': 'Disconnect from gate',
  '{device}과(와) {gate}의 연결을 해제합니다.':
    'Disconnect {device} from {gate}.',
  '연결 해제': 'Disconnect',
  '연결할 게이트': 'Gate to connect',
  '엣지 장치가 없는 게이트가 없음': 'Every gate already has an edge device',
  '게이트에 연결': 'Connect to gate',
  '엣지 장치 삭제': 'Delete edge device',
  '{name}을(를) 삭제합니다.': 'Delete {name}.',
  '엔진 구현': 'Implementation',
  '사용 중인 gate configuration': 'gate configuration in use',
  '엔진 등록 해제': 'Unregister engine',
  '{name}의 등록을 해제합니다.': 'Unregister {name}.',
  '등록 해제': 'Unregister',
  '입력이 끝나면 게이트 도형이 생기고, 기본 설정이 gate configuration으로 함께 등록됩니다.':
    'When you finish, the gate appears on the map and a default gate configuration is registered with it.',
  '예: 10.10.1.16': 'e.g. 10.10.1.16',
  '{gate}에 연결할 엣지 장치입니다. 추가하면 "설치 중"으로 보이다가 잠시 뒤 "연결됨"으로 바뀝니다.':
    'This edge device will be connected to {gate}. It shows "Installing" first and changes to "Connected" shortly after.',
  '예: 엣지06': 'e.g. 엣지06',
  '예: 10.10.2.16': 'e.g. 10.10.2.16',
  '{gate}의 {device}에 등록할 엔진입니다. 등록하면 중지 상태로 생깁니다.':
    'This engine will be registered on {device} of {gate}. It starts in the stopped state.',
  '엔진 이름': 'Engine name',
  '예: 엔진8': 'e.g. 엔진8',
  '게이트 번호는 1 이상의 숫자로 입력하세요.':
    'Enter a gate number of 1 or greater.',
  '게이트 이름을 입력하세요.': 'Enter a gate name.',
  'TP 단말 주소를 입력하세요.': 'Enter the TP terminal address.',
  'TP 단말 포트는 1부터 65535 사이의 숫자로 입력하세요.':
    'Enter a TP terminal port between 1 and 65535.',
  '이미 등록된 게이트 번호입니다.': 'That gate number is already registered.',
  '이미 등록된 게이트 이름입니다.': 'That gate name is already registered.',
  '장치 이름을 입력하세요.': 'Enter a device name.',
  '장치 주소를 입력하세요.': 'Enter the device address.',
  'SSH 포트는 1부터 65535 사이의 숫자로 입력하세요.':
    'Enter an SSH port between 1 and 65535.',
  'SSH 계정을 입력하세요.': 'Enter the SSH account.',
  '엣지 장치 접속 키를 고르세요.': 'Select an edge device access key.',
  '이미 엣지 장치가 연결된 게이트입니다. 기존 연결을 해제한 뒤 추가하세요.':
    'This gate already has an edge device. Disconnect it before adding another.',
  '이미 등록된 장치 이름입니다.': 'That device name is already registered.',
  '이미 등록된 장치 주소입니다. 엣지 장치 하나를 여러 게이트에 연결할 수 없습니다.':
    'That device address is already registered. One edge device cannot be connected to several gates.',
  '게이트에 연결된 엣지 장치에만 엔진을 등록할 수 있습니다.':
    'Engines can be registered only on an edge device connected to a gate.',
  '엣지 장치가 연결된 뒤에 엔진을 등록할 수 있습니다.':
    'Register engines after the edge device is connected.',
  '엔진 이름을 입력하세요.': 'Enter an engine name.',
  '이미 등록된 엔진 이름입니다.': 'That engine name is already registered.',
  'gate configuration을 고르세요.': 'Select a gate configuration.',
  '운영 엔진은 게이트에 하나만 등록할 수 있습니다.':
    'A gate can have only one production engine.',
  '엔진을 찾을 수 없습니다.': 'Engine not found.',
  '게이트에 연결되지 않은 엔진입니다.':
    'This engine is not connected to a gate.',
  '엣지 장치가 연결된 상태여야 실행할 수 있습니다.':
    'The edge device must be connected before the engine can start.',
  '{gate}에서 {engine}이(가) 실행 중입니다. 한 게이트에서는 엔진 하나만 실행할 수 있으니 먼저 중지하세요.':
    '{engine} is running on {gate}. A gate can run only one engine, so stop it first.',
  '{term} 엔진은 중지할 수 없습니다.':
    'An engine cannot be stopped while a delivery is in progress.',
  '실행 중인 엔진은 등록을 해제할 수 없습니다. 먼저 중지하세요.':
    'A running engine cannot be unregistered. Stop it first.',
  '등록된 엔진이 {count}개 있어 연결을 해제할 수 없습니다. 중지된 엔진까지 모두 등록을 해제한 뒤 다시 하세요.':
    '{count} engines are registered, so the device cannot be disconnected. Unregister every engine, including stopped ones, and try again.',
  '연결할 게이트를 고르세요.': 'Select a gate to connect.',
  '엣지 장치를 찾을 수 없습니다.': 'Edge device not found.',
  '게이트에 연결된 엣지 장치는 삭제할 수 없습니다. 먼저 게이트 연결을 해제하세요.':
    'An edge device connected to a gate cannot be deleted. Disconnect it from the gate first.',

  // gate configuration 화면
  '게이트를 고르면 오른쪽에 그 게이트의 gate configuration이 나옵니다.':
    'Select a gate to see its gate configurations on the right.',
  '{name} 실행 중': '{name} running',
  '{name} · 실행 중': '{name} · Running',
  '실행 중인 엔진 없음': 'No running engine',
  '엔진 없음': 'No engine',
  '엣지 장치 없음': 'No edge device',
  '엣지 장치를 연결해야 {term}를 할 수 있음':
    'Connect an edge device before delivering',
  '엣지 장치가 연결된 상태여야 {term}를 할 수 있음':
    'The edge device must be connected before delivering',
  '실행 중인 엔진이 없어 {term}를 할 수 없음':
    'Nothing to deliver to: no engine is running',
  '버전 {version} {term}': 'Delivering version {version}',
  '저장한 버전 {version}: 아직 {term} 전':
    'Version {version} saved, not delivered yet',
  '{name}가 고치는 중': '{name} is editing',
  '{name}가 고치는 중이라 지금은 고칠 수 없습니다.':
    '{name} is editing this gate, so you cannot edit it now.',
  '사용 중: {value}': 'In use: {value}',
  '새로 만들기': 'New',
  '이 게이트의 gate configuration': 'gate configurations of this gate',
  내려받기: 'Download',
  고치기: 'Edit',
  표시: 'Star',
  '마지막 수정': 'Modified',
  '수정한 사람': 'By',
  '표시 끄기': 'Remove star',
  '표시 켜기': 'Add star',
  '관제에서 검증': 'Validate in the console',
  '형식과 값이 맞는지 확인': 'Check the format and values',
  '엣지 장치로 전달': 'Send to the edge device',
  '엣지 장치에서 한 번 더 검증': 'Validate once more on the edge device',
  '엔진 재실행': 'Restart the engine',
  '중지 → 시작': 'Stop → start',
  '결과 확인': 'Confirm the result',
  '엔진의 실행 버전이 {version}인지 확인':
    'Check that the engine is running version {version}',
  '{name} · 버전 {version} 실행 확인됨':
    '{name} · running v{version} confirmed',
  '시험용: 엣지 장치 검증에서 실패시키기':
    'Test: fail at edge device validation',
  '다시 시도': 'Retry',
  '기록이 없음': 'No records',
  '지금 실행 중': 'Running now',
  '내용 보기 ›': 'View ›',
  'gate configuration 새로 만들기': 'New gate configuration',
  '{name}에 버전 1로 생깁니다.': 'It is created on {name} as version 1.',
  '예: 출근 시간 시험': 'e.g. 출근 시간 시험',
  '{name} 고치기': 'Edit {name}',
  '카메라·존 편집 화면은 아직 만들지 않았습니다. 여기서는 고친 것으로 치고 저장해 볼 수 있습니다. 저장하면 버전이 하나 올라갑니다(버전 {version}).':
    'The camera and zone editor has not been built yet. Here you can save as if you had edited it. Saving raises the version by one (version {version}).',
  '고친 것으로 저장': 'Save as edited',
  '{term} 내용': 'Delivery details',
  '등록된 게이트가 없음': 'No gates registered',
  '이 게이트에 같은 이름의 gate configuration이 있습니다.':
    'This gate already has a gate configuration with that name.',
  '복사할 gate configuration을 고르세요.':
    'Select a gate configuration to copy.',
  '고칠 gate configuration을 고르세요.': 'Select a gate configuration to edit.',
  '{term}에는 고칠 수 없습니다.':
    'You cannot edit while a delivery is in progress.',
  '엣지 장치를 연결해야 {term}를 할 수 있습니다.':
    'Connect an edge device before delivering.',
  '엣지 장치가 연결된 상태여야 {term}를 할 수 있습니다.':
    'The edge device must be connected before delivering.',
  '실행 중인 엔진이 없어 {term}를 할 수 없습니다.':
    'Nothing to deliver to: no engine is running.',
  '이미 {term}입니다.': 'A delivery is already in progress.',
  '다시 시도할 내용이 없습니다.': 'There is nothing to retry.',

  // 실시간 감시
  '고른 화면 구성은 계정마다 따로 기억합니다.':
    'The layout you choose is remembered for each account.',
  '화면 구성': 'Layout',
  '큰 화면 + 썸네일': 'Main + thumbnails',
  격자: 'Grid',
  '직접 구성': 'Custom',
  '썸네일 위치': 'Thumbnails',
  썸네일: 'Thumbnails',
  왼쪽: 'Left',
  오른쪽: 'Right',
  위: 'Top',
  아래: 'Bottom',
  '격자 크기': 'Grid size',
  '게이트 {count}개 · 아래로 스크롤': '{count} gates · scroll down',
  '현재 구성 저장': 'Save this layout',
  '저장한 구성': 'Saved layouts',
  '{name} 구성 삭제': 'Delete layout {name}',
  '미확인 {count} ↓': 'Unacknowledged {count} ↓',
  '미확인 {count}': 'Unacknowledged {count}',
  '{name} 계정에 저장됨': 'Saved to account {name}',
  '{name} 계정에 저장합니다.': 'Saved to account {name}.',
  '구성 이름': 'Layout name',
  '예: 출근 시간': 'e.g. 출근 시간',
  '구성 이름을 입력하세요.': 'Enter a layout name.',
  '같은 이름의 구성이 있습니다.': 'A layout with that name already exists.',
  '슬롯이 모두 비어 있습니다.': 'Every slot is empty.',
  '{name} 영상': '{name} video',
  '영상 없음': 'No video',
  '엣지 장치 {status}': 'Edge device {status}',
  '{name} 슬롯 비우기': 'Empty the slot of {name}',
  돌아가기: 'Back',
  '빈 슬롯': 'Empty slot',
  '빈 슬롯 {number}': 'Empty slot {number}',
  '슬롯 {number}에 넣을 게이트': 'Gate for slot {number}',
  '넣을 게이트가 없음': 'No gate left to add',
  '게이트 고르기': 'Select a gate',
  '실시간 이벤트': 'Live events',
  '시험용: 이벤트 발생': 'Test: raise an event',
  '미확인 이벤트 없음': 'No unacknowledged events',
  '영상이 나오는 게이트가 없어 이벤트를 만들 수 없습니다.':
    'No gate has video, so an event cannot be raised.',
  '역 전체': 'Whole station',
  '실시간 보기': 'View live',
  '상황 재생': 'Replay',
  '확인 처리': 'Acknowledge',
  '현재 혼잡도': 'Current crowding',
  '게이트 앞 인원': 'People in front of the gate',
  '확인 불가': 'Unavailable',
  '혼잡 없음': 'No crowding',
  '녹화 영상 자리에 가짜 영상을 보여 줍니다.':
    'A mock video is shown in place of the recording.',
  녹화: 'Recording',

  // 담당 역 지정
  '최초 설정': 'Initial setup',
  '담당 역 지정': 'Assign Station',
  '이 관제가 맡을 역을 정합니다. 저장하기 전에는 다른 화면에 들어갈 수 없습니다.':
    'Choose the station this console is responsible for. Other screens are unavailable until you save.',
  '예: station_id': 'e.g. station_id',
  '영문, 숫자, 점, 밑줄, 물결표, 하이픈만 쓸 수 있습니다.':
    'Only letters, digits, periods, underscores, tildes, and hyphens are allowed.',
  '한글 역명': 'Station name (Korean)',
  '예: OO역': 'e.g. OO역',
  '관제 화면에 보여 줄 역 이름입니다.':
    'The station name shown on the console screens.',
  '예: 10.10.0.10 또는 control.station.local':
    'e.g. 10.10.0.10 or control.station.local',
  '엣지 장치와 화면이 이 관제에 접속할 때 쓰는 IP 주소 또는 호스트 이름입니다. URL이나 포트는 넣지 않습니다.':
    'The IP address or host name that edge devices and screens use to reach this console. Do not include a URL or port.',
  '역 ID는 Database와 영상 저장 경로에 쓰이므로, 한 번 저장하면 바꿀 수 없습니다.':
    'The station ID is used in the Database and the video storage path, so it cannot be changed once saved.',
  '역 설정 저장': 'Save station',
  '이대로 저장할까요?': 'Save these values?',
  '역 ID는 저장한 뒤에 바꿀 수 없습니다.':
    'The station ID cannot be changed after saving.',
  '다시 확인': 'Review',
  '역 설정을 저장하는 중입니다.': 'Saving the station settings.',
  '관제를 다시 시작하는 중입니다.': 'Restarting the console.',
  '영문, 숫자, 점, 밑줄, 물결표, 하이픈으로 1자 이상 64자 이하로 입력하세요.':
    'Use 1 to 64 letters, digits, periods, underscores, tildes, or hyphens.',
  '한글이 들어간 역 이름을 64자 이하로 입력하세요.':
    'Enter a station name of up to 64 characters that contains Korean.',
  'IP 주소나 호스트 이름만 입력하세요. URL, 포트, 공백은 넣을 수 없습니다.':
    'Enter only an IP address or host name. URLs, ports, and spaces are not allowed.',
}
