import sys, subprocess
try:
    import pdfplumber
except ImportError:
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', 'pdfplumber', '-q'])
    import pdfplumber

path = r'd:\微信\记录\xwechat_files\wxid_b6uz4iw136er21_7e5b\msg\file\2026-11\新疆交通职业技术大学-2026华为开发者大赛校赛(1).pdf'
with pdfplumber.open(path) as pdf:
    for i, page in enumerate(pdf.pages):
        text = page.extract_text()
        if text:
            print(f'=== 第{i+1}页 ===')
            print(text)