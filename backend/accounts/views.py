from rest_framework import status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from .serializers import RegisterSerializer
import urllib.parse
import requests

@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST', 'PUT'])
@permission_classes([IsAuthenticated])
def zoho_url_view(request):
    if request.method == 'POST':
        client_id = request.data.get('client_id')
        redirect_uri = request.data.get('redirect_uri')
        state = request.data.get('state', 'dummy_state') 

        if not client_id or not redirect_uri:
            return Response(
                {"error": "client_id and redirect_uri are required"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        params = {
            "scope": "ZOHOPEOPLE.employee.ALL",
            "client_id": client_id,
            "response_type": "code",
            "access_type": "offline",
            "redirect_uri": redirect_uri,
            "prompt": "consent",
            "state": state
        }

        base_url = "https://accounts.zoho.in/oauth/v2/auth"
        zoho_url = f"{base_url}?{urllib.parse.urlencode(params)}"

        return Response({"zoho_url": zoho_url})
    
    elif request.method == 'PUT':
        code = request.data.get('code')
        client_id = request.data.get('client_id')
        client_secret = request.data.get('client_secret')
        redirect_uri = request.data.get('redirect_uri')

        if not all([code, client_id, client_secret, redirect_uri]):
            return Response(
                {"error": "Missing required fields: code, client_id, client_secret, redirect_uri"},
                status=status.HTTP_400_BAD_REQUEST
            )

        token_url = "https://accounts.zoho.in/oauth/v2/token"
        params = {
            "code": code,
            "client_id": client_id,
            "client_secret": client_secret,
            "redirect_uri": redirect_uri,
            "grant_type": "authorization_code"
        }

        try:
            response = requests.post(token_url, params=params)
            response.raise_for_status()
            tokens = response.json()
            return Response(tokens)
        except requests.exceptions.RequestException as e:
            return Response(
                {"error": f"Failed to exchange token: {str(e)}", "details": getattr(e.response, 'text', '') if e.response else ''},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def zoho_employee_view(request):
    zoho_access_token = request.data.get('zoho_access_token')
    api_domain = request.data.get('api_domain', 'https://people.zoho.in')

    if not zoho_access_token:
        return Response(
            {"error": "zoho_access_token is required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Using the standard Zoho People API to get employee records
    # Based on user snippet: https://people.zoho.in/api/forms/P_EmployeeView/records
    # and using Zoho-oauthtoken header
    url = "https://people.zoho.in/api/forms/P_EmployeeView/records"
    
    headers = {
        "Authorization": f"Zoho-oauthtoken {zoho_access_token}",
        "Accept": "application/json"
    }

    try:
        # Note: The snippet uses urllib.request, but we are using requests.
        # requests.get is equivalent to method="GET" (default for urlopen if data is None)
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        return Response(response.json())
    except requests.exceptions.RequestException as e:
        return Response(
            {"error": f"Failed to fetch employees: {str(e)}", "details": getattr(e.response, 'text', '') if e.response else ''},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
