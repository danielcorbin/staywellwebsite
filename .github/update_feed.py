import sys
from xml.sax.saxutils import escape

title = sys.argv[1]
desc = sys.argv[2]
image = sys.argv[3]
url = sys.argv[4]
pub_date = sys.argv[5]

cdata_open = '<![CDATA['
cdata_close = ']]>'

# Image goes in three places so MailerLite's RSS block can find it:
# enclosure, media:content, and an <img> inside the item HTML.
html_body = (
    '<p><img src="' + image + '" alt="' + escape(title, {'"': '&quot;'}) + '" width="600" /></p>'
    '<p>' + desc + '</p>'
)

new_item = (
    '    <item>\n'
    '      <title>' + cdata_open + title + cdata_close + '</title>\n'
    '      <link>' + url + '</link>\n'
    '      <guid isPermaLink="true">' + url + '</guid>\n'
    '      <description>' + cdata_open + html_body + cdata_close + '</description>\n'
    '      <content:encoded>' + cdata_open + html_body + cdata_close + '</content:encoded>\n'
    '      <pubDate>' + pub_date + '</pubDate>\n'
    '      <enclosure url="' + image + '" type="image/jpeg" length="100000"/>\n'
    '      <media:content url="' + image + '" medium="image" type="image/jpeg" width="1200" />\n'
    '    </item>'
)

with open('feed.xml', 'r') as f:
    content = f.read()

# Make sure the namespaces for content:encoded and media:content are declared
rss_start = content.find('<rss')
rss_end = content.find('>', rss_start)
rss_tag = content[rss_start:rss_end]
add = ''
if 'xmlns:content=' not in rss_tag:
    add += ' xmlns:content="http://purl.org/rss/1.0/modules/content/"'
if 'xmlns:media=' not in rss_tag:
    add += ' xmlns:media="http://search.yahoo.com/mrss/"'
if add:
    content = content[:rss_end] + add + content[rss_end:]

if '<item>' in content:
    content = content.replace('<item>', new_item + '\n\n    <item>', 1)
else:
    content = content.replace('</channel>', new_item + '\n\n  </channel>')

with open('feed.xml', 'w') as f:
    f.write(content)

print('feed.xml updated with: ' + url)
