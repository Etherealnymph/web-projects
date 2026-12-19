.class final Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field column:I

.field course:Lcom/etherealnymph/courseflow/Store$Course;

.field date:Ljava/time/LocalDate;

.field location:Landroid/text/StaticLayout;

.field final rect:Landroid/graphics/RectF;

.field session:Lcom/etherealnymph/courseflow/Store$Session;

.field span:I

.field stack:I

.field stackSize:I

.field startRow:I

.field teacher:Landroid/text/StaticLayout;

.field title:Landroid/text/StaticLayout;


# direct methods
.method constructor <init>()V
    .registers 2

    .line 46
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 47
    new-instance v0, Landroid/graphics/RectF;

    invoke-direct {v0}, Landroid/graphics/RectF;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/TimetableWeekView$Hit;->rect:Landroid/graphics/RectF;

    return-void
.end method
