import json
from fastapi.sse import ServerSentEvent

def format_sse(event_id: int, event: dict) -> ServerSentEvent:
    '''One Server-Sent Event: a few text lines, then a blank line.'''
    return ServerSentEvent(id=str(event_id), event=event["type"], data=json.dumps(event))
    # return f'id: {event_id}\nevent: {event['type']}\ndata: {json.dumps(event)}\n\n'