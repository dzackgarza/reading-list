#!/usr/bin/env python3
"""
Generate a tier list graphic from the reading list entries
Split A tier into Classics and Very Good
"""

import os
import json
import requests
from PIL import Image, ImageDraw, ImageFont
from io import BytesIO
import yaml
import glob
import ssl
import urllib3
import random
from tqdm import tqdm

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

TIER_MAPPING = {
    'must_read': 'S',
    'classic': 'A_CLASSIC',
    'very_good': 'A_VERY_GOOD',
    'also_worth_reading': 'B',
    'fantasy': 'C',
    'comic': 'C',
    'non_fiction': 'C'
}

TIER_COLORS = {
    'S': '#FF7F7F',
    'A_CLASSIC': '#FFBF7F',
    'A_VERY_GOOD': '#FFBF7F',
    'B': '#FFFF7F',
    'C': '#7FFF7F',
}

TIER_NAMES = {
    'S': 'S',
    'A_CLASSIC': 'A',
    'A_VERY_GOOD': 'A',
    'B': 'B',
    'C': 'C'
}

TIER_SUBTITLES = {
    'S': 'Must Reads\n(S tier)',
    'A_CLASSIC': 'Classics\n(A tier)',
    'A_VERY_GOOD': 'Very Good\n(A tier)',
    'B': 'Worth Reading\n(B tier)',
    'C': 'More Great Reads\n(C tier)'
}

BOOK_COLORS = [
    '#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd',
    '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf',
    '#393b79', '#637939', '#8c6d31', '#843c39', '#7b4173',
    '#5254a3', '#6b6ecf', '#9c9ede', '#8ca252', '#b5cf6b'
]

def load_entries(entries_dir):
    """Load all entry files and organize by tier"""
    entries_by_tier = {'S': [], 'A_CLASSIC': [], 'A_VERY_GOOD': [], 'B': [], 'C': []}
    
    for entry_file in glob.glob(os.path.join(entries_dir, '*.md')):
        with open(entry_file, 'r') as f:
            content = f.read()
            
        if content.startswith('---'):
            parts = content.split('---', 2)
            if len(parts) >= 3:
                try:
                    metadata = yaml.safe_load(parts[1])
                    category = metadata.get('category', '')
                    tier = TIER_MAPPING.get(category, 'C')
                    
                    base_filename = os.path.splitext(os.path.basename(entry_file))[0]
                    
                    book_title = metadata.get('book_title')
                    series_title = metadata.get('series_title')
                    series_postfix = metadata.get('series_postfix')
                    author = metadata.get('author', 'Unknown')
                    
                    if book_title:
                        display_title = book_title
                        title_prefix = ""
                    elif series_title:
                        display_title = "Series: " + series_title
                        title_prefix = "Series: "
                    else:
                        display_title = "Author: " + author
                        title_prefix = "Author: "
                    
                    entry = {
                        'title': display_title,
                        'author': author,
                        'book_title': book_title,
                        'series_title': series_title,
                        'series_postfix': series_postfix,
                        'cover_url': metadata.get('cover_url', ''),
                        'order': metadata.get('order', 999),
                        'category': category,
                        'base_filename': base_filename
                    }
                    
                    entries_by_tier[tier].append(entry)
                except yaml.YAMLError as e:
                    print(f"Error parsing {entry_file}: {e}")
    
    for tier in entries_by_tier:
        entries_by_tier[tier].sort(key=lambda x: x['order'])
    
    return entries_by_tier

def create_placeholder_cover(title, author, size=(250, 375)):
    """Create a book-like placeholder image"""
    img = Image.new('RGB', size, color='white')
    draw = ImageDraw.Draw(img)
    
    book_color = random.choice(BOOK_COLORS)
    
    draw.rectangle([(0, 0), size], fill=book_color)
    draw.rectangle([(5, 5), (size[0]-5, size[1]-5)], fill='white')
    draw.rectangle([(10, 10), (size[0]-10, size[1]-10)], fill=book_color)
    
    try:
        title_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 14)
        author_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 10)
    except:
        title_font = ImageFont.load_default()
        author_font = ImageFont.load_default()
    
    title_lines = []
    words = title.split()
    current_line = ""
    for word in words:
        test_line = current_line + " " + word if current_line else word
        bbox = draw.textbbox((0, 0), test_line, font=title_font)
        if bbox[2] - bbox[0] > size[0] - 25:
            if current_line:
                title_lines.append(current_line)
                current_line = word
            else:
                title_lines.append(word)
        else:
            current_line = test_line
    if current_line:
        title_lines.append(current_line)
    
    y_offset = 20
    for line in title_lines[:3]:
        bbox = draw.textbbox((0, 0), line, font=title_font)
        text_width = bbox[2] - bbox[0]
        x = (size[0] - text_width) // 2
        draw.text((x, y_offset), line, fill='white', font=title_font)
        y_offset += 20
    
    if author and author != 'Unknown':
        author_text = author.split()[-1]
        bbox = draw.textbbox((0, 0), author_text, font=author_font)
        text_width = bbox[2] - bbox[0]
        x = (size[0] - text_width) // 2
        draw.text((x, size[1] - 30), author_text, fill='white', font=author_font)
    
    return img

def wrap_text(text, font, max_width):
    """Wrap text to fit within max_width, returning list of lines"""
    paragraphs = text.split('\n')
    lines = []
    
    for paragraph in paragraphs:
        words = paragraph.split()
        current_line = ""
        
        for word in words:
            test_line = current_line + " " + word if current_line else word
            temp_img = Image.new('RGB', (1, 1))
            temp_draw = ImageDraw.Draw(temp_img)
            bbox = temp_draw.textbbox((0, 0), test_line, font=font)
            text_width = bbox[2] - bbox[0]
            
            if text_width <= max_width:
                current_line = test_line
            else:
                if current_line:
                    lines.append(current_line)
                    current_line = word
                else:
                    lines.append(word)
                    current_line = ""
        
        if current_line:
            lines.append(current_line)
    
    return lines

def get_extension_from_url(url):
    """Extract file extension from URL"""
    if not url:
        return '.png'
    from urllib.parse import urlparse
    parsed = urlparse(url)
    path = parsed.path
    _, ext = os.path.splitext(path)
    if not ext or ext.lower() not in ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp']:
        return '.png'
    return ext.lower()

def download_cover(url, title, author, base_filename, size=(250, 375), covers_dir='../_entries/covers'):
    """Download and resize book cover, with fallback to placeholder. Uses local cache if available."""
    os.makedirs(covers_dir, exist_ok=True)
    
    extension = get_extension_from_url(url)
    local_cover_path = os.path.join(covers_dir, base_filename + extension)
    
    if os.path.exists(local_cover_path):
        try:
            img = Image.open(local_cover_path)
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            img_ratio = img.width / img.height
            target_ratio = size[0] / size[1]
            
            if img_ratio > target_ratio:
                new_height = size[1]
                new_width = int(new_height * img_ratio)
            else:
                new_width = size[0]
                new_height = int(new_width / img_ratio)
            
            img = img.resize((new_width, new_height), Image.Resampling.LANCZOS)
            
            if img.width > size[0] or img.height > size[1]:
                left = (img.width - size[0]) // 2
                top = (img.height - size[1]) // 2
                img = img.crop((left, top, left + size[0], top + size[1]))
            
            print(f"✓ Using cached cover for: {title}")
            return img
        except Exception as e:
            print(f"✗ Failed to load cached cover for {title}: {str(e)[:50]}... Re-downloading.")
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    
    try:
        response = requests.get(url, headers=headers, timeout=10, verify=False, stream=True)
        response.raise_for_status()
        
        total_size = int(response.headers.get('content-length', 0))
        
        downloaded_data = BytesIO()
        with tqdm(total=total_size, unit='B', unit_scale=True, desc=f"⬇ {title[:30]}", leave=False) as pbar:
            for chunk in response.iter_content(chunk_size=8192):
                if chunk:
                    downloaded_data.write(chunk)
                    pbar.update(len(chunk))
        
        downloaded_data.seek(0)
        img = Image.open(downloaded_data)
        
        img.save(local_cover_path)
        
        if img.mode != 'RGB':
            img = img.convert('RGB')
        
        img_ratio = img.width / img.height
        target_ratio = size[0] / size[1]
        
        if img_ratio > target_ratio:
            new_height = size[1]
            new_width = int(new_height * img_ratio)
        else:
            new_width = size[0]
            new_height = int(new_width / img_ratio)
        
        img = img.resize((new_width, new_height), Image.Resampling.LANCZOS)
        
        if img.width > size[0] or img.height > size[1]:
            left = (img.width - size[0]) // 2
            top = (img.height - size[1]) // 2
            img = img.crop((left, top, left + size[0], top + size[1]))
        
        print(f"✓ Downloaded and cached cover for: {title}")
        return img
    except Exception as e:
        print(f"✗ Failed to download cover for {title}: {str(e)[:50]}... Using placeholder.")
        return create_placeholder_cover(title, author, size)

def create_text_tier_list(entries_by_tier, output_file='tier_list.txt'):
    """Create a text version of the tier list"""
    with open(output_file, 'w') as f:
        f.write("=== a16z Infra Reading List - Tier List ===\n\n")
        
        tier_names = {
            'S': 'S Tier (Must Reads)',
            'A_CLASSIC': 'A Tier (Classics)',
            'A_VERY_GOOD': 'A Tier (Very Good)',
            'B': 'B Tier (Also Worth Reading)',
            'C': 'C Tier (Fantasy, Comics, Non-Fiction)'
        }
        
        for tier in ['S', 'A_CLASSIC', 'A_VERY_GOOD', 'B', 'C']:
            if not entries_by_tier[tier]:
                continue
                
            f.write(f"{tier_names[tier]}\n")
            f.write("=" * len(tier_names[tier]) + "\n")
            
            for entry in entries_by_tier[tier]:
                title = entry['title'] or 'Unknown'
                author = entry['author'] or 'Unknown'
                f.write(f"- {title} by {author}\n")
            
            f.write("\n")

def create_other_tier_list(entries_by_tier, output_file='tier_list_other.png'):
    """Create a tier list for other categories (fantasy, non-fiction) with authors display"""
    tier_height = 480
    tier_label_width = 240
    cover_width = 250
    cover_height = 375
    padding = 15
    max_books_per_row = 6
    
    category_colors = {
        'fantasy': '#FF7F7F',
        'non_fiction': '#FFFF7F'
    }
    
    category_names = {
        'fantasy': 'Fantasy',
        'non_fiction': 'Non-Fiction'
    }
    
    entries_by_category = {
        'fantasy': [],
        'non_fiction': []
    }
    
    for entry in entries_by_tier['C']:
        cat = entry['category']
        if cat in entries_by_category:
            entries_by_category[cat].append(entry)
    
    rows_data = []
    for category in ['fantasy', 'non_fiction']:
        if not entries_by_category[category]:
            continue
        
        entries = entries_by_category[category]
        num_rows = (len(entries) + max_books_per_row - 1) // max_books_per_row
        
        for row_idx in range(num_rows):
            start_idx = row_idx * max_books_per_row
            end_idx = min(start_idx + max_books_per_row, len(entries))
            row_entries = entries[start_idx:end_idx]
            
            rows_data.append({
                'category': category,
                'entries': row_entries,
                'is_first_row': row_idx == 0,
                'row_number': row_idx + 1,
                'total_rows': num_rows
            })
    
    num_rows = len(rows_data)
    title_height = 80
    img_height = title_height + num_rows * tier_height
    
    img_width = tier_label_width + (max_books_per_row * (cover_width + padding)) + padding
    
    img = Image.new('RGB', (img_width, img_height), color='white')
    draw = ImageDraw.Draw(img)
    
    try:
        header_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 48)
        title_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 56)
        category_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 36)
        book_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 20)
    except:
        header_font = ImageFont.load_default()
        title_font = ImageFont.load_default()
        category_font = ImageFont.load_default()
        book_font = ImageFont.load_default()
    
    title_text = "a16z Infra Other Reading"
    title_bbox = draw.textbbox((0, 0), title_text, font=header_font)
    title_width = title_bbox[2] - title_bbox[0]
    title_x = (img_width - title_width) // 2
    draw.text((title_x, 20), title_text, fill='black', font=header_font)
    
    y_offset = title_height
    for row_data in rows_data:
        category = row_data['category']
        entries = row_data['entries']
        is_first_row = row_data['is_first_row']
        row_number = row_data['row_number']
        total_rows = row_data['total_rows']
        
        draw.rectangle(
            [(0, y_offset), (img_width, y_offset + tier_height)],
            fill=category_colors[category]
        )
        
        draw.rectangle(
            [(0, y_offset), (tier_label_width, y_offset + tier_height)],
            fill='black'
        )
        
        if is_first_row and total_rows == 1:
            cat_name = category_names[category]
        elif is_first_row:
            cat_name = f"{category_names[category]}\n(part {row_number}/{total_rows})"
        else:
            cat_name = f"{category_names[category]}\n(part {row_number}/{total_rows})"
        
        wrapped_cat_lines = wrap_text(cat_name, category_font, tier_label_width - 20)
        
        line_height = 42
        total_text_height = len(wrapped_cat_lines) * line_height
        start_y = y_offset + (tier_height - total_text_height) // 2
        
        current_y = start_y
        for line in wrapped_cat_lines:
            line_bbox = draw.textbbox((0, 0), line, font=category_font)
            line_width = line_bbox[2] - line_bbox[0]
            draw.text(
                ((tier_label_width - line_width) // 2, current_y),
                line,
                fill='white',
                font=category_font
            )
            current_y += line_height
        
        draw.line(
            [(tier_label_width, y_offset), (tier_label_width, y_offset + tier_height)],
            fill='black',
            width=3
        )
        
        x_offset = tier_label_width + padding
        for entry in entries:
            cover = download_cover(
                entry['cover_url'], 
                entry['title'] or 'Unknown', 
                entry['author'],
                entry['base_filename'],
                (cover_width, cover_height)
            )
            gap = 5
            vertical_padding = 20
            cover_y = y_offset + vertical_padding
            
            img.paste(cover, (x_offset, cover_y))
            
            author_text = entry['author'] or 'Unknown'
            series_title = entry.get('series_title')
            series_postfix = entry.get('series_postfix')
            book_title = entry.get('book_title')
            
            text_elements = []
            
            author_lines = wrap_text(author_text, book_font, cover_width - 4)
            if len(author_lines) > 1:
                author_lines = author_lines[:1]
            for line in author_lines:
                text_elements.append({'text': line, 'font': book_font, 'height': 24})
            
            if series_title:
                series_text = series_title
                if series_postfix:
                    series_text += " " + series_postfix
                series_lines = wrap_text(series_text, book_font, cover_width - 4)
                remaining_lines = 3 - len(text_elements)
                if len(series_lines) > remaining_lines:
                    series_lines = series_lines[:remaining_lines]
                    if series_lines and len(series_lines[-1]) > 20:
                        series_lines[-1] = series_lines[-1][:20] + '...'
                for line in series_lines:
                    text_elements.append({'text': line, 'font': book_font, 'height': 24})
            elif book_title:
                book_lines = wrap_text(book_title, book_font, cover_width - 4)
                remaining_lines = 3 - len(text_elements)
                if len(book_lines) > remaining_lines:
                    book_lines = book_lines[:remaining_lines]
                    if book_lines and len(book_lines[-1]) > 20:
                        book_lines[-1] = book_lines[-1][:20] + '...'
                for line in book_lines:
                    text_elements.append({'text': line, 'font': book_font, 'height': 24})
            
            text_bg_height = sum(elem['height'] for elem in text_elements) + 6
            text_y = cover_y + cover_height + gap
            
            draw.rectangle(
                [(x_offset - 2, text_y - 2), (x_offset + cover_width + 2, text_y + text_bg_height)],
                fill=(255, 255, 255, 200)
            )
            
            current_y = text_y
            for elem in text_elements:
                draw.text((x_offset, current_y), elem['text'], fill='black', font=elem['font'])
                current_y += elem['height']
            
            x_offset += cover_width + padding
        
        draw.line(
            [(0, y_offset + tier_height), (img_width, y_offset + tier_height)],
            fill='black',
            width=3
        )
        
        y_offset += tier_height
    
    img.save(output_file, 'PNG')
    print(f"Other categories tier list saved to {output_file}")
    
    md_file = output_file.replace('.png', '.md')
    with open(md_file, 'w') as f:
        f.write("# Other Reading List\n\n")
        f.write("Fantasy and Non-Fiction\n\n")
        
        for category in ['fantasy', 'non_fiction']:
            if not entries_by_category[category]:
                continue
            
            f.write(f"## {category_names[category]}\n\n")
            
            for entry in entries_by_category[category]:
                author = entry['author'] or 'Unknown'
                series_title = entry.get('series_title')
                series_postfix = entry.get('series_postfix')
                book_title = entry.get('book_title')
                
                if series_title:
                    series_text = series_title
                    if series_postfix:
                        series_text += " " + series_postfix
                    f.write(f"- **{author}** - {series_text}\n")
                elif book_title:
                    f.write(f"- **{author}** - {book_title}\n")
                else:
                    f.write(f"- **{author}**\n")
            
            f.write("\n")
    
    print(f"Other categories markdown list saved to {md_file}")

def create_sci_fi_tier_list(entries_by_tier, output_file='tier_list_sci_fi.png'):
    """Create a sci-fi tier list (displays authors and series titles)"""
    tier_height = 480
    tier_label_width = 240
    cover_width = 250
    cover_height = 375
    padding = 15
    
    scifi_tiers = ['S', 'A_CLASSIC', 'A_VERY_GOOD', 'B']
    num_tiers = len([tier for tier in scifi_tiers if entries_by_tier[tier]])
    title_height = 80
    img_height = title_height + num_tiers * tier_height
    
    max_books_in_tier = max(len(entries_by_tier[tier]) for tier in scifi_tiers if entries_by_tier[tier])
    img_width = tier_label_width + (max_books_in_tier * (cover_width + padding)) + padding
    
    img = Image.new('RGB', (img_width, img_height), color='white')
    draw = ImageDraw.Draw(img)
    
    try:
        header_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 48)
        title_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 56)
        tier_letter_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 120)
        tier_text_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 36)
        book_font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 20)
    except:
        header_font = ImageFont.load_default()
        title_font = ImageFont.load_default()
        tier_letter_font = ImageFont.load_default()
        tier_text_font = ImageFont.load_default()
        book_font = ImageFont.load_default()
    
    title_text = "a16z Infra Sci-fi Tier List"
    title_bbox = draw.textbbox((0, 0), title_text, font=header_font)
    title_width = title_bbox[2] - title_bbox[0]
    title_x = (img_width - title_width) // 2
    draw.text((title_x, 20), title_text, fill='black', font=header_font)
    
    tier_letters = {
        'S': 'S',
        'A_CLASSIC': 'A',
        'A_VERY_GOOD': 'A',
        'B': 'B'
    }
    
    tier_descriptions = {
        'S': 'Must Reads',
        'A_CLASSIC': 'Classics',
        'A_VERY_GOOD': 'Very Good/ Modern',
        'B': 'Also Worth Reading'
    }
    
    y_offset = title_height
    for tier in scifi_tiers:
        if not entries_by_tier[tier]:
            continue
            
        draw.rectangle(
            [(0, y_offset), (img_width, y_offset + tier_height)],
            fill=TIER_COLORS[tier]
        )
        
        draw.rectangle(
            [(0, y_offset), (tier_label_width, y_offset + tier_height)],
            fill='black'
        )
        
        tier_letter = tier_letters[tier]
        tier_description = tier_descriptions[tier]
        
        letter_bbox = draw.textbbox((0, 0), tier_letter, font=tier_letter_font)
        letter_width = letter_bbox[2] - letter_bbox[0]
        letter_height = letter_bbox[3] - letter_bbox[1]
        
        wrapped_desc_lines = wrap_text(tier_description, tier_text_font, tier_label_width - 20)
        desc_line_height = 42
        total_desc_height = len(wrapped_desc_lines) * desc_line_height
        
        letter_y = y_offset + 60
        gap = 35
        desc_start_y = letter_y + letter_height + gap
        
        total_content_height = letter_height + gap + total_desc_height
        if total_content_height < tier_height - 120:
            extra_space = tier_height - total_content_height - 120
            letter_y += extra_space // 2
            desc_start_y = letter_y + letter_height + gap
        
        draw.text(
            ((tier_label_width - letter_width) // 2, letter_y),
            tier_letter,
            fill='white',
            font=tier_letter_font
        )
        
        current_y = desc_start_y
        for line in wrapped_desc_lines:
            line_bbox = draw.textbbox((0, 0), line, font=tier_text_font)
            line_width = line_bbox[2] - line_bbox[0]
            draw.text(
                ((tier_label_width - line_width) // 2, current_y),
                line,
                fill='white',
                font=tier_text_font
            )
            current_y += desc_line_height
        
        draw.line(
            [(tier_label_width, y_offset), (tier_label_width, y_offset + tier_height)],
            fill='black',
            width=3
        )
        
        x_offset = tier_label_width + padding
        for entry in entries_by_tier[tier]:
            if x_offset + cover_width > img_width - padding:
                break
                
            cover = download_cover(
                entry['cover_url'], 
                entry['title'] or 'Unknown', 
                entry['author'],
                entry['base_filename'],
                (cover_width, cover_height)
            )
            gap = 5
            vertical_padding = 20
            cover_y = y_offset + vertical_padding
            
            img.paste(cover, (x_offset, cover_y))
            
            author_text = entry['author'] or 'Unknown'
            series_title = entry.get('series_title')
            series_postfix = entry.get('series_postfix')
            book_title = entry.get('book_title')
            
            text_elements = []
            
            author_lines = wrap_text(author_text, book_font, cover_width - 4)
            if len(author_lines) > 1:
                author_lines = author_lines[:1]
            for line in author_lines:
                text_elements.append({'text': line, 'font': book_font, 'height': 24})
            
            if series_title:
                series_text = series_title
                if series_postfix:
                    series_text += " " + series_postfix
                series_lines = wrap_text(series_text, book_font, cover_width - 4)
                remaining_lines = 3 - len(text_elements)
                if len(series_lines) > remaining_lines:
                    series_lines = series_lines[:remaining_lines]
                    if series_lines and len(series_lines[-1]) > 20:
                        series_lines[-1] = series_lines[-1][:20] + '...'
                for line in series_lines:
                    text_elements.append({'text': line, 'font': book_font, 'height': 24})
            elif book_title:
                book_lines = wrap_text(book_title, book_font, cover_width - 4)
                remaining_lines = 3 - len(text_elements)
                if len(book_lines) > remaining_lines:
                    book_lines = book_lines[:remaining_lines]
                    if book_lines and len(book_lines[-1]) > 20:
                        book_lines[-1] = book_lines[-1][:20] + '...'
                for line in book_lines:
                    text_elements.append({'text': line, 'font': book_font, 'height': 24})
            
            text_bg_height = sum(elem['height'] for elem in text_elements) + 6
            text_y = cover_y + cover_height + gap
            
            draw.rectangle(
                [(x_offset - 2, text_y - 2), (x_offset + cover_width + 2, text_y + text_bg_height)],
                fill=(255, 255, 255, 200)
            )
            
            current_y = text_y
            for elem in text_elements:
                draw.text((x_offset, current_y), elem['text'], fill='black', font=elem['font'])
                current_y += elem['height']
            
            x_offset += cover_width + padding
        
        draw.line(
            [(0, y_offset + tier_height), (img_width, y_offset + tier_height)],
            fill='black',
            width=3
        )
        
        y_offset += tier_height
    
    img.save(output_file, 'PNG')
    print(f"Sci-Fi tier list saved to {output_file}")
    
    md_file = output_file.replace('.png', '.md')
    with open(md_file, 'w') as f:
        f.write("# Sci-Fi Reading List\n\n")
        
        tier_full_names_md = {
            'S': 'S Tier - Must Reads',
            'A_CLASSIC': 'A Tier - Classics',
            'A_VERY_GOOD': 'A Tier - Very Good',
            'B': 'B Tier - Also Worth Reading'
        }
        
        for tier in scifi_tiers:
            if not entries_by_tier[tier]:
                continue
            
            f.write(f"## {tier_full_names_md[tier]}\n\n")
            
            for entry in entries_by_tier[tier]:
                author = entry['author'] or 'Unknown'
                series_title = entry.get('series_title')
                series_postfix = entry.get('series_postfix')
                book_title = entry.get('book_title')
                
                if series_title:
                    series_text = series_title
                    if series_postfix:
                        series_text += " " + series_postfix
                    f.write(f"- **{author}** - {series_text}\n")
                elif book_title:
                    f.write(f"- **{author}** - {book_title}\n")
                else:
                    f.write(f"- **{author}**\n")
            
            f.write("\n")
    
    print(f"Sci-Fi markdown list saved to {md_file}")

if __name__ == '__main__':
    print("Generating tier lists...\n")
    
    entries_dir = '../_entries'
    entries_by_tier = load_entries(entries_dir)
    
    print("\nBooks by category:")
    print(f"  S Tier (Must Reads): {len(entries_by_tier['S'])} books")
    print(f"  A Tier (Classics): {len(entries_by_tier['A_CLASSIC'])} books")
    print(f"  A Tier (Very Good): {len(entries_by_tier['A_VERY_GOOD'])} books")
    print(f"  B Tier (Also Worth Reading): {len(entries_by_tier['B'])} books")
    
    fantasy_count = sum(1 for e in entries_by_tier['C'] if e['category'] == 'fantasy')
    comic_count = sum(1 for e in entries_by_tier['C'] if e['category'] == 'comic')
    nonfiction_count = sum(1 for e in entries_by_tier['C'] if e['category'] == 'non_fiction')
    print(f"  Fantasy: {fantasy_count} books")
    print(f"  Comics: {comic_count} books")
    print(f"  Non-Fiction: {nonfiction_count} books")
    
    print("\nDownloading covers and creating tier lists...")
    
    print("\n1. Creating Sci-Fi tier list...")
    create_sci_fi_tier_list(entries_by_tier, 'tier_list_sci_fi.png')
    
    print("\n2. Creating Other Categories tier list...")
    create_other_tier_list(entries_by_tier, 'tier_list_other.png')
