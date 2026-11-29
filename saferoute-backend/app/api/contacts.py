from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.contact_schema import ContactCreate, ContactUpdate, ContactResponse
from app.repositories.contact_repository import ContactRepository
from app.security.auth import get_current_user_id

router = APIRouter(prefix="/contacts", tags=["Trusted Contacts"])

@router.get("", response_model=List[ContactResponse])
async def list_contacts(user_id: str = Depends(get_current_user_id)):
    return ContactRepository.list_by_user(user_id)

@router.post("", response_model=ContactResponse, status_code=status.HTTP_201_CREATED)
async def create_contact(data: ContactCreate, user_id: str = Depends(get_current_user_id)):
    return ContactRepository.create(user_id, data)

@router.patch("/{contact_id}", response_model=ContactResponse)
async def update_contact(contact_id: str, data: ContactUpdate, user_id: str = Depends(get_current_user_id)):
    updated = ContactRepository.update(contact_id, user_id, data)
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact not found or unauthorized")
    return updated

@router.delete("/{contact_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_contact(contact_id: str, user_id: str = Depends(get_current_user_id)):
    deleted = ContactRepository.delete(contact_id, user_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact not found or unauthorized")
    return None
