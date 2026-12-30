from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """Wrap DRF error responses consistently with a top-level detail and field errors."""
    response = exception_handler(exc, context)
    if response is None:
        return None

    data = response.data
    if isinstance(data, dict):
        if 'detail' in data and len(data) == 1:
            response.data = {'detail': str(data['detail']), 'errors': {}}
        elif 'errors' not in data:
            first_msg = ''
            for val in data.values():
                if isinstance(val, list) and val:
                    first_msg = str(val[0])
                    break
                if isinstance(val, str):
                    first_msg = val
                    break
            response.data = {
                'detail': first_msg or 'Validation error.',
                'errors': data,
            }
    elif isinstance(data, list) and data:
        response.data = {'detail': str(data[0]), 'errors': {'non_field_errors': data}}

    return response

