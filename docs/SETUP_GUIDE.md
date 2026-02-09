# 식품안전나라 데이터 수집 자동화 - 환경 변수 설정 가이드

## Supabase Dashboard에서 설정해야 할 환경 변수

Edge Functions > `fetch-food-safety-data` > Settings > Environment Variables에서 추가:

```env
# 이메일 서비스 (Resend)
RESEND_API_KEY=re_xxxxxxxxxxxx
EMAIL_RECIPIENTS=recipient1@example.com,recipient2@example.com
EMAIL_FROM=noreply@resend.dev   # 또는 검증된 도메인

# API 키 (기존)
FOOD_SAFETY_API_KEY=a203b7d752984099b101
FOOD_SAFETY_API_URL=http://openapi.foodsafetykorea.go.kr/api
```

## GitHub Repository Secrets 설정

Settings > Secrets and Variables > Actions에서 추가:

```
SUPABASE_URL=https://tfuhsxmqixwjydiunilr.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Resend 설정 방법

1. https://resend.com 가입
2. API Keys 메뉴에서 API 키 생성
3. (선택) 도메인 인증으로 발신자 주소 설정

## 배포 명령어

```bash
# Edge Function 배포
npx supabase functions deploy fetch-food-safety-data

# GitHub Actions는 push 후 자동 활성화
git add .
git commit -m "feat: add scheduling and email notification"
git push
```
