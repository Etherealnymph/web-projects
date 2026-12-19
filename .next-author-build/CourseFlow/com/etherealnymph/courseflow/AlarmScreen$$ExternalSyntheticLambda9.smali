.class public final synthetic Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/etherealnymph/courseflow/Pickers$OnDate;
.implements Lcom/etherealnymph/courseflow/Pickers$OnNumber;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;

.field public final synthetic f$1:Landroid/widget/TextView;


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Object;Landroid/widget/TextView;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;->f$0:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;->f$1:Landroid/widget/TextView;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final picked(I)V
    .registers 3

    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;->f$0:Ljava/lang/Object;

    check-cast v0, Lcom/etherealnymph/courseflow/Store$Todo;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;->f$1:Landroid/widget/TextView;

    invoke-static {v0, p0, p1}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$39cm1PO4_Xc_7_SGjD4psYkRx3U(Lcom/etherealnymph/courseflow/Store$Todo;Landroid/widget/TextView;I)V

    return-void
.end method

.method public final picked(Ljava/time/LocalDate;)V
    .registers 5

    iget v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;->$r8$classId:I

    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;->f$1:Landroid/widget/TextView;

    const/4 v2, 0x0

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;->f$0:Ljava/lang/Object;

    packed-switch v0, :pswitch_data_24

    goto :goto_17

    :pswitch_b
    check-cast p0, [Ljava/lang/String;

    .line 381
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p1

    aput-object p1, p0, v2

    .line 382
    invoke-virtual {v1, p1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    return-void

    .line 0
    :goto_17
    check-cast p0, [Ljava/lang/String;

    .line 377
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p1

    aput-object p1, p0, v2

    .line 378
    invoke-virtual {v1, p1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    return-void

    nop

    :pswitch_data_24
    .packed-switch 0x0
        :pswitch_b
    .end packed-switch
.end method
