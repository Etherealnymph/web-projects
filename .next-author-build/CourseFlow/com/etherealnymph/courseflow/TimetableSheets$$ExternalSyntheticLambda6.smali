.class public final synthetic Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic f$0:Landroid/widget/EditText;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$2:Lcom/etherealnymph/courseflow/Store$Session;

.field public final synthetic f$3:Lcom/etherealnymph/courseflow/Store$Vault;

.field public final synthetic f$4:[I

.field public final synthetic f$5:[I

.field public final synthetic f$6:Landroid/widget/EditText;

.field public final synthetic f$7:Landroid/widget/EditText;

.field public final synthetic f$8:Lcom/etherealnymph/courseflow/TimetableSheets$SessionCallback;

.field public final synthetic f$9:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>(Landroid/widget/EditText;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Session;Lcom/etherealnymph/courseflow/Store$Vault;[I[ILandroid/widget/EditText;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/TimetableSheets$SessionCallback;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 11

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$0:Landroid/widget/EditText;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$1:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$2:Lcom/etherealnymph/courseflow/Store$Session;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$3:Lcom/etherealnymph/courseflow/Store$Vault;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$4:[I

    iput-object p6, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$5:[I

    iput-object p7, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$6:Landroid/widget/EditText;

    iput-object p8, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$7:Landroid/widget/EditText;

    iput-object p9, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$8:Lcom/etherealnymph/courseflow/TimetableSheets$SessionCallback;

    iput-object p10, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$9:Lcom/etherealnymph/courseflow/Sheet;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 7

    iget-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$0:Landroid/widget/EditText;

    iget-object v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$1:Lcom/etherealnymph/courseflow/MainActivity;

    .line 544
    :try_start_4
    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Lcom/etherealnymph/courseflow/WeekSpec;->parse(Ljava/lang/String;)Ljava/util/ArrayList;

    move-result-object p1
    :try_end_10
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_10} :catch_c3

    .line 549
    invoke-virtual {p1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_1d

    const-string p0, "\u8bf7\u586b\u5199\u5468\u6b21\uff0c\u4f8b\u5982 1-16"

    .line 550
    invoke-static {v0, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto/16 :goto_d4

    .line 553
    :cond_1d
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$3:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$4:[I

    const/4 v3, 0x0

    aget v4, v2, v3

    invoke-virtual {v1, v4}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    iget-object v4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$2:Lcom/etherealnymph/courseflow/Store$Session;

    iput-object v1, v4, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    .line 554
    iget-object v1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$5:[I

    aget v1, v1, v3

    aget v2, v2, v3

    if-ne v1, v2, :cond_3d

    const-string v0, ""

    goto :goto_47

    :cond_3d
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    :goto_47
    iput-object v0, v4, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    .line 555
    iput-object p1, v4, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    .line 556
    invoke-virtual {p1, v3}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget v0, v0, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    iput v0, v4, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    .line 557
    invoke-virtual {p1}, Ljava/util/ArrayList;->size()I

    move-result v0

    const/4 v1, 0x1

    sub-int/2addr v0, v1

    invoke-virtual {p1, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget v0, v0, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    iput v0, v4, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    .line 558
    invoke-virtual {p1}, Ljava/util/ArrayList;->size()I

    move-result v0

    if-ne v0, v1, :cond_74

    invoke-virtual {p1, v3}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    goto :goto_76

    :cond_74
    const-string p1, "all"

    :goto_76
    iput-object p1, v4, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    .line 559
    iget-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$6:Landroid/widget/EditText;

    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p1

    iput-object p1, v4, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    .line 560
    iget-object p1, v4, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    invoke-virtual {p1}, Ljava/util/ArrayList;->clear()V

    .line 561
    iget-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$7:Landroid/widget/EditText;

    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p1

    const-string v0, "[\u3001,\uff0c;\uff1b/]+"

    invoke-virtual {p1, v0}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object p1

    array-length v0, p1

    :goto_9e
    if-ge v3, v0, :cond_b8

    aget-object v1, p1, v3

    .line 562
    invoke-virtual {v1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-nez v2, :cond_b5

    iget-object v2, v4, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v2, v1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_b5
    add-int/lit8 v3, v3, 0x1

    goto :goto_9e

    .line 564
    :cond_b8
    iget-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$8:Lcom/etherealnymph/courseflow/TimetableSheets$SessionCallback;

    invoke-interface {p1, v4}, Lcom/etherealnymph/courseflow/TimetableSheets$SessionCallback;->onSession(Lcom/etherealnymph/courseflow/Store$Session;)V

    .line 565
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda6;->f$9:Lcom/etherealnymph/courseflow/Sheet;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    goto :goto_d4

    :catch_c3
    move-exception p0

    .line 546
    invoke-virtual {p0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p1

    if-nez p1, :cond_cd

    const-string p0, "\u5468\u6b21\u683c\u5f0f\u6709\u8bef"

    goto :goto_d1

    :cond_cd
    invoke-virtual {p0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p0

    :goto_d1
    invoke-static {v0, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    :goto_d4
    return-void
.end method
