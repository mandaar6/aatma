"use client";
import { useEffect, useState } from 'react';

export default function EvidencePanel({project, onChange}) {
    const [files, setFiles] = useState([]);
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    useEffect(() => {
        let active = true;
        setFiles([]);
        setMessage('');
        if (project.trim()) fetch('/api/evidence?project=' + encodeURIComponent(project.trim()))
            .then(r => { if (!r.ok) throw Error(); return r.json(); })
            .then(list => { if (active) setFiles(list); })
            .catch(() => { if (active) setMessage('Could not load project evidence.'); });
        return () => { active = false; };
    }, [project]);
    async function upload(event) {
        const input = event.target;
        const file = input.files[0];
        if (!file) return;
        const form = new FormData();
        form.append('project', project.trim());
        form.append('file', file);
        setBusy(true);
        try {
            const response = await fetch('/api/evidence', {method:'POST', body:form});
            if (!response.ok) throw Error('Upload failed. Use a text file under 1 MiB.');
            setFiles(await response.json());
            setMessage('Saved project evidence.');
        } catch (error) { setMessage(error.message); }
        finally { setBusy(false); input.value = ''; }
    }
    return <section className="card">
        <label className="label">Project name (optional)<input className="input" maxLength={100} disabled={busy} value={project} onChange={e => onChange(e.target.value)} /></label>
        {project.trim() && <><label className="label">Add project evidence<input type="file" disabled={busy} accept=".txt,.md,.yaml,.yml,.json" onChange={upload}/></label>
        <p>Matching passages are sent to the analysis provider.</p>
        <ul>{files.map(f => <li key={f.name}>{f.name} ({f.versions} versions)</li>)}</ul></>}
        <p role="status">{message}</p>
    </section>;
}
