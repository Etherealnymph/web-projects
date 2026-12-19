.class public final synthetic Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;

.field public final synthetic f$1:Ljava/lang/Object;

.field public final synthetic f$2:Ljava/io/Serializable;

.field public final synthetic f$3:Ljava/lang/Object;

.field public final synthetic f$4:Ljava/lang/Object;

.field public final synthetic f$5:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/io/Serializable;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V
    .registers 8

    .line 0
    iput p7, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->f$0:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->f$1:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->f$2:Ljava/io/Serializable;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->f$3:Ljava/lang/Object;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->f$4:Ljava/lang/Object;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->f$5:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 13

    iget p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->$r8$classId:I

    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->f$5:Ljava/lang/Object;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->f$4:Ljava/lang/Object;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->f$3:Ljava/lang/Object;

    iget-object v3, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->f$2:Ljava/io/Serializable;

    iget-object v4, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->f$1:Ljava/lang/Object;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda5;->f$0:Ljava/lang/Object;

    packed-switch p1, :pswitch_data_66

    goto :goto_28

    :pswitch_12
    move-object v5, p0

    check-cast v5, Lcom/etherealnymph/courseflow/AlarmScreen;

    move-object v6, v4

    check-cast v6, Lcom/etherealnymph/courseflow/Store$Alarm;

    move-object v7, v3

    check-cast v7, Ljava/lang/String;

    move-object v8, v2

    check-cast v8, [Landroid/widget/TextView;

    move-object v9, v1

    check-cast v9, [Ljava/lang/String;

    move-object v10, v0

    check-cast v10, [Landroid/widget/LinearLayout;

    invoke-static/range {v5 .. v10}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$C4Mjepvqy0BZawjti0lpo5lFkjU(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Ljava/lang/String;[Landroid/widget/TextView;[Ljava/lang/String;[Landroid/widget/LinearLayout;)V

    return-void

    :goto_28
    check-cast p0, Landroid/widget/EditText;

    check-cast v4, Lcom/etherealnymph/courseflow/Store$Vault;

    check-cast v3, [Ljava/time/LocalDate;

    check-cast v2, Lcom/etherealnymph/courseflow/Store;

    check-cast v1, Lcom/etherealnymph/courseflow/Sheet;

    check-cast v0, Lcom/etherealnymph/courseflow/MainActivity;

    .line 54
    invoke-virtual {p0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    .line 55
    invoke-virtual {p0}, Ljava/lang/String;->isEmpty()Z

    move-result p1

    if-eqz p1, :cond_48

    const-string p0, "\u6211\u7684\u8bfe\u8868"

    .line 56
    :cond_48
    iput-object p0, v4, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    const/4 p0, 0x0

    .line 57
    aget-object p1, v3, p0

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p1

    iput-object p1, v4, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    .line 58
    invoke-virtual {v2}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 59
    invoke-virtual {v1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 60
    iput p0, v0, Lcom/etherealnymph/courseflow/MainActivity;->scheduleWeekOffset:I

    .line 61
    iput p0, v0, Lcom/etherealnymph/courseflow/MainActivity;->agendaWeekOffset:I

    .line 62
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    const-string p0, "\u5b66\u671f\u8bbe\u7f6e\u5df2\u66f4\u65b0"

    .line 63
    invoke-static {v0, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    return-void

    :pswitch_data_66
    .packed-switch 0x0
        :pswitch_12
    .end packed-switch
.end method
