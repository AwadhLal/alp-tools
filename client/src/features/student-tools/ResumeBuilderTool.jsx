import { useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ResumeBuilderTool() {
  const [name, setName] = useState('Aarav Sharma');
  const [email, setEmail] = useState('aarav@example.com');
  const [phone, setPhone] = useState('+91 9876543210');
  const [summary, setSummary] = useState('Computer Science graduate focused on full-stack web development.');
  const [education, setEducation] = useState('B.Tech Computer Science — ABC University (2021–2025)');
  const [skills, setSkills] = useState('JavaScript, React, Node.js, MongoDB, SQL');
  const [experience, setExperience] = useState('Software Intern at TechCorp — Built REST APIs and React dashboards.');
  const [projects, setProjects] = useState('ALP Tools — Privacy-first digital utility platform.');

  const exportPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    let y = 50;
    const margin = 45;
    const maxW = 505;

    const addHeading = (text) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text(text, margin, y);
      y += 16;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
    };

    const addBlock = (text) => {
      const lines = doc.splitTextToSize(text, maxW);
      doc.text(lines, margin, y);
      y += lines.length * 14 + 10;
    };

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text(name, margin, y);
    y += 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`${email} | ${phone}`, margin, y);
    y += 24;

    addHeading('SUMMARY');
    addBlock(summary);
    addHeading('EDUCATION');
    addBlock(education);
    addHeading('SKILLS');
    addBlock(skills);
    addHeading('EXPERIENCE');
    addBlock(experience);
    addHeading('PROJECTS');
    addBlock(projects);

    doc.save(`${name.toLowerCase().replace(/\s+/g, '-')}-resume.pdf`);
    toast.success('Selectable-text resume PDF downloaded.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Resume Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <textarea rows={2} className="w-full rounded border p-2 text-sm bg-background" value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Summary" />
          <textarea rows={2} className="w-full rounded border p-2 text-sm bg-background" value={education} onChange={(e) => setEducation(e.target.value)} placeholder="Education" />
          <textarea rows={2} className="w-full rounded border p-2 text-sm bg-background" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Skills" />
          <textarea rows={3} className="w-full rounded border p-2 text-sm bg-background" value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="Experience" />
          <textarea rows={2} className="w-full rounded border p-2 text-sm bg-background" value={projects} onChange={(e) => setProjects(e.target.value)} placeholder="Projects" />
          <Button onClick={exportPdf}>
            <Download className="h-4 w-4" /> Export Selectable PDF
          </Button>
          <p className="text-xs text-muted-foreground">
            Generates a clean selectable-text PDF locally. Does not guarantee ATS selection or
            employment.
          </p>
        </CardContent>
      </Card>

      <Card className="bg-white text-slate-900">
        <CardContent className="p-6 space-y-4 text-sm">
          <div>
            <h2 className="text-2xl font-bold">{name}</h2>
            <p className="text-slate-600">{email} | {phone}</p>
          </div>
          <div><h3 className="font-bold uppercase text-xs text-slate-500">Summary</h3><p>{summary}</p></div>
          <div><h3 className="font-bold uppercase text-xs text-slate-500">Education</h3><p>{education}</p></div>
          <div><h3 className="font-bold uppercase text-xs text-slate-500">Skills</h3><p>{skills}</p></div>
          <div><h3 className="font-bold uppercase text-xs text-slate-500">Experience</h3><p>{experience}</p></div>
          <div><h3 className="font-bold uppercase text-xs text-slate-500">Projects</h3><p>{projects}</p></div>
        </CardContent>
      </Card>
    </div>
  );
}
