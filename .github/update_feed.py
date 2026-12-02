import sys

title = sys.argv[1]
desc = sys.argv[2]
image = sys.argv[3]
url = sys.argv[4]
pub_date = sys.argv[5]

cdata_open = '<![CDATA['
cdata_close = ']]>'

new_item = (
    '    <item>\n'
    '      <title>' + cdata_open + title + cdata_close + '</title>\n'
    '      <link>' + url + '</link>\n'
    '      <guid isPermaLink="true">' + url + '</guid>\n'
    '      <description>' + cdata_open + desc + cdata_close + '</description>\n'
    '      <pubDate>' + pub_date + '</pubDate>\n'
    '      <enclosure url="' + image + '" type="image/jpeg" length="0"/>\n'
    '    </item>'
)

with open('feed.xml', 'r') as f:
    content = f.read()

if '<item>' in content:
    content = content.replace('<item>', new_item + '\n\n    <item>', 1)
else:
    content = content.replace('</channel>', new_item + '\n\n  </channel>')

with open('feed.xml', 'w') as f:
    f.write(content)

print('feed.xml updated with: ' + url)
