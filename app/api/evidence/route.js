import { listFiles, saveEvidence } from '../../lib/evidence';

export async function GET(request) {
    const project = new URL(request.url).searchParams.get('project');
    return Response.json(listFiles(project || ''), {headers: {'Cache-Control':'no-store'}});
}

export async function POST(request) {
    const data = await request.formData();
    const project = data.get('project');
    const file = data.get('file');
    if (typeof project !== 'string' || !project.trim() || project.length > 100 ||
        !file?.name || !/\.(md|txt|ya?ml|json)$/i.test(file.name) || file.size > 1024 * 1024) {
        return Response.json({error:'Use a project name and a text artifact under 1 MiB.'}, {status:400});
    }
    saveEvidence(project.trim(), file.name, await file.text());
    return Response.json(listFiles(project.trim()));
}
