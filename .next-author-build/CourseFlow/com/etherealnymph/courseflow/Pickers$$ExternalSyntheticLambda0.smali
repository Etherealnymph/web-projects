.class public final synthetic Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;

.field public final synthetic f$1:Ljava/lang/Object;

.field public final synthetic f$2:Ljava/lang/Object;

.field public final synthetic f$3:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/Store$TimeSlot;[Ljava/lang/Runnable;)V
    .registers 6

    const/4 v0, 0x4

    iput v0, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->f$0:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->f$3:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->f$1:Ljava/lang/Object;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->f$2:Ljava/lang/Object;

    return-void
.end method

.method public synthetic constructor <init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V
    .registers 6

    .line 0
    iput p5, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->f$0:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->f$1:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->f$2:Ljava/lang/Object;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->f$3:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 13

    iget p1, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->$r8$classId:I

    const/4 v0, 0x0

    iget-object v1, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->f$3:Ljava/lang/Object;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->f$2:Ljava/lang/Object;

    iget-object v3, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->f$1:Ljava/lang/Object;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda0;->f$0:Ljava/lang/Object;

    packed-switch p1, :pswitch_data_142

    goto/16 :goto_120

    :pswitch_10
    check-cast p0, Lcom/etherealnymph/courseflow/MainActivity;

    move-object v6, v3

    check-cast v6, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    check-cast v2, [Ljava/lang/Runnable;

    .line 624
    aget-object v7, v2, v0

    .line 641
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object p1

    .line 642
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v5

    .line 644
    iget-object v1, v5, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v1, Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :cond_2d
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_58

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Course;

    .line 645
    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v2}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v2

    :cond_3f
    :goto_3f
    invoke-interface {v2}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_2d

    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Session;

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    iget-object v4, v6, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_3f

    add-int/lit8 v0, v0, 0x1

    goto :goto_3f

    :cond_58
    if-nez v0, :cond_5d

    const-string v0, "\u8fd9\u4e2a\u65f6\u95f4\u6bb5\u6ca1\u6709\u88ab\u8bfe\u7a0b\u4f7f\u7528\u3002"

    goto :goto_70

    .line 648
    :cond_5d
    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "\u6709 "

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v0, " \u4e2a\u4e0a\u8bfe\u5b89\u6392\u6b63\u5728\u4f7f\u7528\u8fd9\u4e2a\u65f6\u95f4\u6bb5\uff0c\u5220\u9664\u540e\u8fd9\u4e9b\u5b89\u6392\u4e5f\u4f1a\u88ab\u79fb\u9664\u3002"

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    :goto_70
    const-string v1, "\u5220\u9664\u65f6\u95f4\u6bb5\uff1f"

    .line 649
    iget-object v2, v6, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    new-instance v3, Ljava/lang/StringBuilder;

    const-string v4, "\u300c"

    invoke-direct {v3, v4}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v3, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v2, "\u300d\n"

    invoke-virtual {v3, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    const-string v2, "\u5220\u9664"

    const/4 v3, 0x1

    new-instance v10, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;

    const/4 v9, 0x4

    move-object v4, v10

    move-object v8, p0

    invoke-direct/range {v4 .. v9}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    move-object v4, p0

    move-object v5, p1

    move-object v6, v1

    move-object v7, v0

    move-object v8, v2

    move v9, v3

    invoke-static/range {v4 .. v10}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void

    .line 0
    :pswitch_9f
    check-cast p0, [Lcom/etherealnymph/courseflow/Store$Attachment;

    check-cast v3, [Landroid/media/MediaPlayer;

    check-cast v2, Landroid/widget/TextView;

    check-cast v1, Lcom/etherealnymph/courseflow/MainActivity;

    .line 87
    aget-object p1, p0, v0

    if-nez p1, :cond_ac

    goto :goto_e3

    .line 89
    :cond_ac
    :try_start_ac
    aget-object p1, v3, v0

    if-eqz p1, :cond_b6

    .line 90
    invoke-virtual {p1}, Landroid/media/MediaPlayer;->release()V

    const/4 p1, 0x0

    .line 91
    aput-object p1, v3, v0

    .line 93
    :cond_b6
    new-instance p1, Landroid/media/MediaPlayer;

    invoke-direct {p1}, Landroid/media/MediaPlayer;-><init>()V

    aput-object p1, v3, v0

    .line 94
    aget-object p0, p0, v0

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->path:Ljava/lang/String;

    invoke-virtual {p1, p0}, Landroid/media/MediaPlayer;->setDataSource(Ljava/lang/String;)V

    .line 95
    aget-object p0, v3, v0

    invoke-virtual {p0}, Landroid/media/MediaPlayer;->prepare()V

    .line 96
    aget-object p0, v3, v0

    invoke-virtual {p0}, Landroid/media/MediaPlayer;->start()V

    const-string p0, "\u505c\u6b62"

    .line 97
    invoke-virtual {v2, p0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 98
    aget-object p0, v3, v0

    new-instance p1, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;

    invoke-direct {p1, v2, v3}, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;-><init>(Landroid/widget/TextView;[Landroid/media/MediaPlayer;)V

    invoke-virtual {p0, p1}, Landroid/media/MediaPlayer;->setOnCompletionListener(Landroid/media/MediaPlayer$OnCompletionListener;)V
    :try_end_dd
    .catch Ljava/lang/Exception; {:try_start_ac .. :try_end_dd} :catch_de

    goto :goto_e3

    :catch_de
    const-string p0, "\u64ad\u653e\u5931\u8d25"

    .line 104
    invoke-static {v1, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    :goto_e3
    return-void

    .line 0
    :pswitch_e4
    check-cast p0, Lcom/etherealnymph/courseflow/NotesScreen;

    check-cast v3, Landroid/widget/EditText;

    check-cast v2, Landroid/widget/EditText;

    check-cast v1, Lcom/etherealnymph/courseflow/Sheet;

    invoke-static {p0, v3, v2, v1}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$XAJls-yiFe5C0sMc7Ww-4yqJOCI(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_f0
    check-cast p0, [Ljava/lang/String;

    check-cast v3, [Ljava/lang/String;

    check-cast v2, Landroid/widget/TextView;

    check-cast v1, Landroid/widget/TextView;

    const-string p1, ""

    .line 393
    aput-object p1, p0, v0

    .line 394
    aput-object p1, v3, v0

    const-string p0, "\u5f00\u59cb\u65e5\u671f"

    .line 395
    invoke-virtual {v2, p0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const-string p0, "\u7ed3\u675f\u65e5\u671f"

    .line 396
    invoke-virtual {v1, p0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    return-void

    .line 0
    :pswitch_109
    check-cast p0, Lcom/etherealnymph/courseflow/Pickers$OnTime;

    check-cast v3, Lcom/etherealnymph/courseflow/WheelPicker;

    check-cast v2, Lcom/etherealnymph/courseflow/WheelPicker;

    check-cast v1, Lcom/etherealnymph/courseflow/Sheet;

    .line 68
    invoke-virtual {v3}, Lcom/etherealnymph/courseflow/WheelPicker;->getValue()I

    move-result p1

    invoke-virtual {v2}, Lcom/etherealnymph/courseflow/WheelPicker;->getValue()I

    move-result v0

    invoke-interface {p0, p1, v0}, Lcom/etherealnymph/courseflow/Pickers$OnTime;->picked(II)V

    .line 69
    invoke-virtual {v1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    return-void

    .line 0
    :goto_120
    check-cast p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    check-cast v3, Lcom/etherealnymph/courseflow/MainActivity;

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Segment;

    check-cast v1, [Ljava/lang/Runnable;

    .line 721
    iget-object p1, p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {p1}, Ljava/util/ArrayList;->size()I

    move-result p1

    const/4 v4, 0x1

    if-gt p1, v4, :cond_137

    const-string p0, "\u81f3\u5c11\u4fdd\u7559\u4e00\u4e2a\u5206\u6bb5"

    .line 722
    invoke-static {v3, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_141

    .line 725
    :cond_137
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {p0, v2}, Ljava/util/ArrayList;->remove(Ljava/lang/Object;)Z

    .line 726
    aget-object p0, v1, v0

    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    :goto_141
    return-void

    :pswitch_data_142
    .packed-switch 0x0
        :pswitch_109
        :pswitch_f0
        :pswitch_e4
        :pswitch_9f
        :pswitch_10
    .end packed-switch
.end method
