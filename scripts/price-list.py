"""Run python3 scripts/price-list.py after changes to stock. Requires Node and ReportLab."""
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
import json, subprocess
for lang in ('sw','en'):
    sw=lang=='sw'
    js="""import {products,categories,unit,sizeOf} from './src/catalog.js'
    console.log(JSON.stringify(categories.slice(1).map(c=>[c['LANG'],products.filter(p=>p.category===c.id).map(p=>[p.sku,p.name,sizeOf(p,'LANG'),p.price,unit(p,true)])])))""".replace('LANG',lang)
    groups=json.loads(subprocess.check_output(['node','--input-type=module','-e',js]))
    doc=Canvas('public/beatrice-'+lang+'.pdf',pagesize=A4,invariant=True)
    doc.setTitle("Beatrice Wellness | Tanzania · TZS")
    def draw(x,y,t,size=10,bold=False,color='#163f30',right=False):
        doc.setFillColor(HexColor(color))
        doc.setFont('Helvetica-Bold' if bold else 'Helvetica',size)
        (doc.drawRightString if right else doc.drawString)(x,y,t)
    def block(y,h,color):
        doc.setFillColor(HexColor(color))
        doc.roundRect(28,y,539,h,5,fill=1,stroke=0)
    for i,sections in enumerate([groups[:2],groups[2:]]):
        block(733,82,'#153f32')
        draw(43,782,"beatrice wellness",23,True,'#fffae7')
        draw(552,782,'TANZANIA    /    TZS',11,True,'#f6d47c',True)
        draw(43,751,'Bei za rejea   /   VAT 18% imo' if sw else 'Reference prices   /   Includes 18% VAT',12,False,'#ffffff')
        draw(552,751,'+255 650 469 749',12,True,'#ffffff',True)
        for x,t in zip([40,80,298,456,555],['#','Bidhaa' if sw else 'Product','Ukubwa' if sw else 'Pack','Kawaida' if sw else 'Retail','Mwanachama*' if sw else 'Member*']):
            draw(x,711,t,10,True,right=x>=456)
        y=688
        for group,rows in sections:
            block(y-5,18,'#eff3e6')
            draw(40,y,group+'  /  '+str(len(rows)),10,True)
            y-=20
            for code,name,pack,price,member in rows:
                draw(40,y,code,9)
                draw(80,y,name,9.6)
                draw(298,y,pack,9)
                draw(456,y,f'{price:,}',9.6,True,right=True)
                draw(555,y,f'{member:,}',9.6,True,right=True)
                y-=20
        block(87,31,'#ffedbf')
        draw(40,99,'Aloe Vera Gel Tri-Pak  3 x 1 L    /    TZS 261,949     /    '+('Okoa' if sw else 'Save')+' TZS 4,190',11,True)
        draw(40,67,'* Makadirio ya punguzo la 5% kwa bidhaa moja. Hayachanganywi na ofa ya Tri-Pak.' if sw else '* Estimated 5% off each item. Does not combine with the Tri-Pak offer.',9)
        draw(40,49,'Thibitisha bei, upatikanaji na nauli kwa Beatrice kabla ya kulipa.' if sw else 'Confirm price, stock and delivery with Beatrice before payment.',9)
        draw(553,49,str(i+1)+' / 2',10,True,right=True)
        doc.linkURL("https://wa.me/255650469749",(427,740,563,770))
        doc.showPage()
    doc.save()
