const fs = require('fs');
const files = [
  'src/actions/user.ts',
  'src/app/profile/page.tsx',
  'src/app/onboarding/page.tsx',
  'src/actions/challenge.ts',
  'src/app/history/page.tsx',
  'src/app/dashboard/page.tsx',
  'src/app/day/[id]/page.tsx'
];

files.forEach(file => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    // Remove the next-auth import
    content = content.replace(/import\s+\{\s*getServerSession\s*\}\s+from\s+['"]next-auth['"];?\r?\n/g, '');
    // Update the local auth import
    content = content.replace(/import\s+\{\s*authOptions\s*\}\s+from\s+['"]@\/lib\/auth['"];?/g, 'import { getServerSession, authOptions } from "@/lib/auth";');
    fs.writeFileSync(file, content);
  }
});
console.log('Imports updated successfully.');
