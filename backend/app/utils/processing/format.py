import json

def format_sse(event_id: int, event: dict) -> str:
    '''One Server-Sent Event: a few text lines, then a blank line.'''
    return f'id: {event_id}\nevent: {event['type']}\ndata: {json.dumps(event)}\n\n'