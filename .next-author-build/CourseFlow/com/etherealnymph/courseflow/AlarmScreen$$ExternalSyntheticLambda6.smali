.class public final synthetic Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;

.field public final synthetic f$1:Ljava/lang/Object;

.field public final synthetic f$2:I

.field public final synthetic f$3:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity$Screen;Ljava/lang/Object;ILjava/lang/Object;I)V
    .registers 6

    .line 0
    iput p5, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->f$0:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->f$1:Ljava/lang/Object;

    iput p3, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->f$2:I

    iput-object p4, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->f$3:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/Store$Session;I[Landroid/widget/TextView;Lcom/etherealnymph/courseflow/Palette;)V
    .registers 6

    const/4 v0, 0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->f$0:Ljava/lang/Object;

    iput p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->f$2:I

    iput-object p3, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->f$1:Ljava/lang/Object;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->f$3:Ljava/lang/Object;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 7

    iget p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->$r8$classId:I

    iget v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->f$2:I

    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->f$3:Ljava/lang/Object;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->f$1:Ljava/lang/Object;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;->f$0:Ljava/lang/Object;

    packed-switch p1, :pswitch_data_3e

    goto :goto_33

    :pswitch_e
    check-cast p0, Lcom/etherealnymph/courseflow/Store$Session;

    check-cast v2, [Landroid/widget/TextView;

    check-cast v1, Lcom/etherealnymph/courseflow/Palette;

    .line 457
    iput v0, p0, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    const/4 p0, 0x1

    move p1, p0

    :goto_18
    const/4 v3, 0x7

    if-gt p1, v3, :cond_28

    .line 458
    aget-object v3, v2, p1

    if-ne p1, v0, :cond_21

    move v4, p0

    goto :goto_22

    :cond_21
    const/4 v4, 0x0

    :goto_22
    invoke-static {v3, v4, v1}, Lcom/etherealnymph/courseflow/Ui;->setChipSelected(Landroid/widget/TextView;ZLcom/etherealnymph/courseflow/Palette;)V

    add-int/lit8 p1, p1, 0x1

    goto :goto_18

    :cond_28
    return-void

    .line 0
    :pswitch_29
    check-cast p0, Lcom/etherealnymph/courseflow/AlarmScreen;

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Alarm;

    check-cast v1, Landroid/widget/TextView;

    invoke-static {p0, v2, v0, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$ZrE7ck88wXAn3ZPOGerhNPAQ9jo(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;ILandroid/widget/TextView;)V

    return-void

    :goto_33
    check-cast p0, Lcom/etherealnymph/courseflow/TodosScreen;

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Todo;

    check-cast v1, [Landroid/widget/TextView;

    invoke-static {p0, v2, v0, v1}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$DFAZ1H-ZXLfjSVHCDO6X5jDUzyU(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;I[Landroid/widget/TextView;)V

    return-void

    nop

    :pswitch_data_3e
    .packed-switch 0x0
        :pswitch_29
        :pswitch_e
    .end packed-switch
.end method
