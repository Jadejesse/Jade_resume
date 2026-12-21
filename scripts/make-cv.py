"""Run from the project root with Python, ReportLab and Node available."""
from pathlib import Path
import json, subprocess
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor as color
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
imports = ''.join('import { '+n+" } from './src/data/"+n+".js';" for n in ('profile','experience','skills','projects'))
content=json.loads(subprocess.check_output(['node','--input-type=module','-e',imports+'console.log(JSON.stringify([profile,experience,skills,projects]))']))
p,jobs,skills,projects=content
fonts=Path('/usr/share/fonts/truetype/liberation')
for f,k in [('Sans','Regular'),('Bold','Bold')]:
    pdfmetrics.registerFont(TTFont(f,str(fonts/('LiberationSans-'+k+'.ttf'))))
w,h=A4
m=42
d=canvas.Canvas('public/Jade-Chen-CV.pdf',pagesize=A4)
d.setTitle('Jade Chen | CyberDefense')
d.setAuthor(p['name'])
ink='#102338';text='#24394a';accent='#036873';muted='#4d6472'
def txt(x,y,s,size=11,col=ink,bold=False,right=False):
    f='Bold' if bold else 'Sans'
    d.setFillColor(color(col));d.setFont(f,size)
    a=pdfmetrics.stringWidth(s,f,size)
    if not right and x+a>w-m+2:print('overflow',s)
    (d.drawRightString if right else d.drawString)(x,h-y,s)
    return a
def line(y,x=m,x2=w-m):
    d.setStrokeColor(color('#c6d8da'));d.setLineWidth(.7);d.line(x,h-y,x2,h-y)
def block(t,y,fs=11.05,pad=0,leading=15.2):
    for row in simpleSplit(t,'Sans',fs,w-2*m-pad):
        txt(m+pad,y,row,fs,text);y+=leading
    return y
def foot(page):
    line(h-39);txt(m,h-22,p['name']+'   /   Microsoft CyberDefense',9,muted)
    txt(w-m,h-22,str(page)+'   /   2',9,muted,True,True)
    d.showPage()
def head(y,label):
    a=txt(m,y,label.upper(),10.4,accent,True);line(y-3,m+a+13)
    return y+21
def job(y,j,items,cont=False,company=True):
    if company:
        # Use the same employer marks as the interactive timeline.
        if j['company']=='Microsoft':
            for off,fill in enumerate(['#f35022','#80ba01','#02a4ef','#ffb902']):
                d.setFillColor(color(fill))
                d.rect(m+7.5*(off%2), h-y+4.25-7.5*(off//2), 6.7, 6.7, stroke=0, fill=1)
        else:
            logo='aws' if j['company'].startswith('Amazon') else 'coles'
            d.drawImage('public/assets/companies/'+logo+'.png',m,h-y-3.25,width=15,height=15,mask='auto')
        txt(m+21,y,j['company'],13.5,ink,True)
        loc=' · '.join([j['location']]+([j['employment'],j['workMode']] if 'workMode' in j else []))
        txt(w-m,y,loc,10,muted,False,True)
        y+=19
    txt(m,y,j['role']+(' (continued)' if cont else ''),11.55,accent,True)
    txt(w-m,y,j['period'],10.05,muted,True,True)
    y+=17
    for item in items:
        d.setFillColor(color(accent));d.circle(m+3,h-y+3.6,1.6,fill=1,stroke=0)
        y=block(item,y,pad=13)+4.4
    return y+10
def contacts(y):
    c=p['contact']
    x=m
    for label,url in [(c['email'],'mailto:'+c['email']),(c['phone'],'tel:'+c['phone'].replace(' ','')),('LinkedIn',c['linkedin']),('GitHub',c['github'])]:
        a=txt(x,y,label,10.55,accent,True)
        d.linkURL(url,(x,h-y-3,x+a,h-y+10))
        x+=a+23
txt(m,62,p['name'],30,ink,True)
txt(w-m,60,p['location'],10,muted,False,True)
txt(m,84,p['role'],14.3,accent,True)
contacts(105)
y=head(135,'Profile')
for t in p['summary']:y=block(t,y)+5
y=head(y+9,'Experience')
y=job(y,jobs[0],jobs[0]['highlights'])
y=job(y,jobs[1],jobs[1]['highlights'][:3],company=False)
print('p1',y,h-37)
foot(1)
txt(m,44,p['name'],20,ink,True)
txt(w-m,43,p['role'],10,accent,True,True)
y=head(73,'Experience')
y=job(y,jobs[1],jobs[1]['highlights'][3:],True)
for jobdata in jobs[2:]:y=job(y,jobdata,jobdata['highlights'])
y=head(y+3,'Technical skills')
for i,sk in enumerate(skills):
    txt(m+int(i/4)*260,y+(i%4)*15,sk['label'],10.5,text)
y=head(y+70,'Education & certifications')
edu=p['education'][0]
txt(m,y,edu['degree'],11.5,ink,True)
txt(w-m,y,edu['year'],10.5,muted,True,True)
txt(m,y+16,edu['school']+' · '+edu['location'],10.75,text)
cert=p['certificates'][0]
a=txt(m,y+37,cert['name'],11.15,ink,True)
txt(w-m,y+37,cert['code'],10.5,accent,True,True)
d.linkURL(cert['url'],(m,h-y-42,w-m,h-y-24))
assert y+37 < h-49
print('p2',y+37,h-37)
foot(2)
d.save()
