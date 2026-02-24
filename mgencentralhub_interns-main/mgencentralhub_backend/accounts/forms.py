from django import forms
from django.contrib.auth.forms import UserCreationForm, UserChangeForm
from .models import Employee

class EmployeeCreationForm(UserCreationForm):
    # These generate the standard Django "Password" and "Password Confirmation" fields
    password_1 = forms.CharField(
        label="Password",
        widget=forms.PasswordInput,
        help_text="Enter a password."
    )
    password_2 = forms.CharField(
        label="Password confirmation",
        widget=forms.PasswordInput,
        help_text="Enter the same password as before, for verification."
    )

    class Meta:
        model = Employee
        # These are the fields you want to fill out when creating a user
        fields = (
            'email', 
            'employee_id', 
            'first_name', 
            'last_name', 
            'department', 
            'job_title', 
            'roles',
            'system_role'
        )

class EmployeeChangeForm(UserChangeForm):
    class Meta:
        model = Employee
        fields = '__all__'