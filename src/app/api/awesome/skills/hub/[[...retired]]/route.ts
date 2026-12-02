import { NextResponse } from 'next/server'

function retired() {
  return NextResponse.json({ error: 'ERR_SKILL_HUB_RETIRED' }, { status: 410 })
}

export { retired as GET, retired as POST, retired as PATCH, retired as DELETE }
