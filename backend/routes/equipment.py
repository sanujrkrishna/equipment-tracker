
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from database import get_db
from websocket_manager import manager
from auth import get_current_user
import models
import schemas

router = APIRouter()


# Add equipment
@router.post(
    "/equipment",
    response_model=schemas.EquipmentResponse
)
async def add_equipment(
    equipment: schemas.EquipmentCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    new_equipment = models.Equipment(
        name=equipment.name,
        type=equipment.type,
        status=equipment.status,
        user_id=current_user.id
    )

    try:
        db.add(new_equipment)
        db.commit()
        db.refresh(new_equipment)

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database operation failed"
        )

    await manager.broadcast(current_user.id, {
        "message": "Equipment added",
        "equipment": {
            "id": new_equipment.id,
            "name": new_equipment.name,
            "type": new_equipment.type,
            "status": new_equipment.status
        }
    })

    return new_equipment


# Get equipment belonging to logged-in user
@router.get(
    "/equipment",
    response_model=list[schemas.EquipmentResponse]
)
def get_equipment(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    try:
        equipment_list = db.query(models.Equipment).filter(
            models.Equipment.user_id == current_user.id
        ).all()

        return equipment_list

    except SQLAlchemyError:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve equipment"
        )


# Update equipment
@router.put(
    "/equipment/{equipment_id}",
    response_model=schemas.EquipmentResponse
)
async def update_equipment(
    equipment_id: int,
    equipment: schemas.EquipmentCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    try:
        existing_equipment = db.query(models.Equipment).filter(
            models.Equipment.id == equipment_id,
            models.Equipment.user_id == current_user.id
        ).first()

        if existing_equipment is None:
            raise HTTPException(
                status_code=404,
                detail="Equipment not found"
            )

        existing_equipment.name = equipment.name
        existing_equipment.type = equipment.type
        existing_equipment.status = equipment.status

        db.commit()
        db.refresh(existing_equipment)

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database operation failed"
        )

    await manager.broadcast(current_user.id, {
        "message": "Equipment updated",
        "equipment": {
            "id": existing_equipment.id,
            "name": existing_equipment.name,
            "type": existing_equipment.type,
            "status": existing_equipment.status
        }
    })

    return existing_equipment


# Delete equipment
@router.delete("/equipment/{equipment_id}")
async def delete_equipment(
    equipment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    try:
        equipment = db.query(models.Equipment).filter(
            models.Equipment.id == equipment_id,
            models.Equipment.user_id == current_user.id
        ).first()

        if equipment is None:
            raise HTTPException(
                status_code=404,
                detail="Equipment not found"
            )

        deleted_id = equipment.id

        db.delete(equipment)
        db.commit()

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database operation failed"
        )

    await manager.broadcast(current_user.id, {
        "message": "Equipment deleted",
        "equipment": {
            "id": deleted_id
        }
    })

    return {"message": "Equipment deleted successfully"}
