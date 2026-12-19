.class public final synthetic Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;

.field public final synthetic f$1:Landroid/widget/EditText;

.field public final synthetic f$2:Ljava/lang/Object;

.field public final synthetic f$3:Ljava/lang/Object;

.field public final synthetic f$4:Ljava/lang/Object;

.field public final synthetic f$5:Z

.field public final synthetic f$6:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>(Landroid/widget/EditText;Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/Store$TimeSlot;Lcom/etherealnymph/courseflow/MainActivity;ZLcom/etherealnymph/courseflow/Sheet;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 9

    const/4 v0, 0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$1:Landroid/widget/EditText;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$0:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$2:Ljava/lang/Object;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$3:Ljava/lang/Object;

    iput-boolean p5, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$5:Z

    iput-object p6, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$6:Lcom/etherealnymph/courseflow/Sheet;

    iput-object p7, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$4:Ljava/lang/Object;

    return-void
.end method

.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/RichEditText;Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/PrivateVault$Secret;ZLcom/etherealnymph/courseflow/Sheet;)V
    .registers 9

    const/4 v0, 0x0

    iput v0, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$0:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$1:Landroid/widget/EditText;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$2:Ljava/lang/Object;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$3:Ljava/lang/Object;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$4:Ljava/lang/Object;

    iput-boolean p6, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$5:Z

    iput-object p7, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$6:Lcom/etherealnymph/courseflow/Sheet;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 13

    iget p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->$r8$classId:I

    iget-object v0, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$4:Ljava/lang/Object;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$3:Ljava/lang/Object;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$2:Ljava/lang/Object;

    iget-object v3, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$0:Ljava/lang/Object;

    packed-switch p1, :pswitch_data_122

    goto :goto_24

    :pswitch_e
    move-object v4, v3

    check-cast v4, Lcom/etherealnymph/courseflow/NotesScreen;

    iget-object v5, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$1:Landroid/widget/EditText;

    move-object v6, v2

    check-cast v6, Lcom/etherealnymph/courseflow/RichEditText;

    move-object v7, v1

    check-cast v7, Lcom/etherealnymph/courseflow/RichEditorHelper;

    move-object v8, v0

    check-cast v8, Lcom/etherealnymph/courseflow/PrivateVault$Secret;

    iget-boolean v9, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$5:Z

    iget-object v10, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$6:Lcom/etherealnymph/courseflow/Sheet;

    invoke-static/range {v4 .. v10}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$SL8qgznqqUSkOJTa8YJ9aq_gSGI(Lcom/etherealnymph/courseflow/NotesScreen;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/RichEditText;Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/PrivateVault$Secret;ZLcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :goto_24
    check-cast v3, Lcom/etherealnymph/courseflow/Store;

    check-cast v2, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    check-cast v1, Lcom/etherealnymph/courseflow/MainActivity;

    check-cast v0, Lcom/etherealnymph/courseflow/Sheet;

    .line 754
    iget-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$1:Landroid/widget/EditText;

    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p1

    .line 755
    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    const/4 v5, 0x1

    if-eqz v4, :cond_5f

    iget-object p1, v3, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {p1}, Ljava/util/ArrayList;->size()I

    move-result p1

    add-int/2addr p1, v5

    new-instance v4, Ljava/lang/StringBuilder;

    const-string v6, "\u7b2c "

    invoke-direct {v4, v6}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v4, p1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p1, " \u8282"

    invoke-virtual {v4, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 756
    :cond_5f
    new-instance v4, Ljava/util/ArrayList;

    iget-object v6, v2, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-direct {v4, v6}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    .line 757
    invoke-virtual {v4}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v6

    :cond_6a
    invoke-interface {v6}, Ljava/util/Iterator;->hasNext()Z

    move-result v7

    if-eqz v7, :cond_8f

    invoke-interface {v6}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Lcom/etherealnymph/courseflow/Store$Segment;

    .line 758
    iget-object v8, v7, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    invoke-static {v8}, Lcom/etherealnymph/courseflow/Dates;->minutes(Ljava/lang/String;)I

    move-result v8

    .line 759
    iget-object v7, v7, Lcom/etherealnymph/courseflow/Store$Segment;->end:Ljava/lang/String;

    invoke-static {v7}, Lcom/etherealnymph/courseflow/Dates;->minutes(Ljava/lang/String;)I

    move-result v7

    if-ltz v8, :cond_88

    if-ltz v7, :cond_88

    if-gt v7, v8, :cond_6a

    :cond_88
    const-string p0, "\u7ed3\u675f\u65f6\u95f4\u5fc5\u987b\u665a\u4e8e\u5f00\u59cb\u65f6\u95f4"

    .line 761
    invoke-static {v1, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto/16 :goto_121

    .line 765
    :cond_8f
    new-instance v6, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;

    const/4 v7, 0x5

    invoke-direct {v6, v7}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;-><init>(I)V

    invoke-static {v6}, Ljava/util/Comparator;->comparingInt(Ljava/util/function/ToIntFunction;)Ljava/util/Comparator;

    move-result-object v6

    invoke-virtual {v4, v6}, Ljava/util/ArrayList;->sort(Ljava/util/Comparator;)V

    .line 766
    :goto_9c
    invoke-virtual {v4}, Ljava/util/ArrayList;->size()I

    move-result v6

    if-ge v5, v6, :cond_c7

    .line 767
    invoke-virtual {v4, v5}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Lcom/etherealnymph/courseflow/Store$Segment;

    iget-object v6, v6, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    invoke-static {v6}, Lcom/etherealnymph/courseflow/Dates;->minutes(Ljava/lang/String;)I

    move-result v6

    add-int/lit8 v7, v5, -0x1

    invoke-virtual {v4, v7}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Lcom/etherealnymph/courseflow/Store$Segment;

    iget-object v7, v7, Lcom/etherealnymph/courseflow/Store$Segment;->end:Ljava/lang/String;

    invoke-static {v7}, Lcom/etherealnymph/courseflow/Dates;->minutes(Ljava/lang/String;)I

    move-result v7

    if-ge v6, v7, :cond_c4

    const-string p0, "\u5206\u6bb5\u4e4b\u95f4\u4e0d\u80fd\u91cd\u53e0"

    .line 768
    invoke-static {v1, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto :goto_121

    :cond_c4
    add-int/lit8 v5, v5, 0x1

    goto :goto_9c

    .line 772
    :cond_c7
    iput-object p1, v2, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    .line 773
    iput-object v4, v2, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    iget-boolean p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$5:Z

    if-eqz p1, :cond_d9

    .line 774
    iget-object v4, v3, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v4, v2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_109

    :cond_d9
    const/4 v4, 0x0

    .line 776
    :goto_da
    iget-object v5, v3, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v5}, Ljava/util/ArrayList;->size()I

    move-result v5

    if-ge v4, v5, :cond_109

    .line 777
    iget-object v5, v3, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v5, v4}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    iget-object v6, v2, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    invoke-virtual {v5, v6}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v5

    if-eqz v5, :cond_106

    .line 778
    iget-object v5, v3, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v5, v5, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v5, v4, v2}, Ljava/util/ArrayList;->set(ILjava/lang/Object;)Ljava/lang/Object;

    goto :goto_109

    :cond_106
    add-int/lit8 v4, v4, 0x1

    goto :goto_da

    .line 783
    :cond_109
    :goto_109
    invoke-virtual {v3}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 784
    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda6;->f$6:Lcom/etherealnymph/courseflow/Sheet;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 785
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 786
    invoke-virtual {v1}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    if-eqz p1, :cond_11c

    const-string p0, "\u65f6\u95f4\u6bb5\u5df2\u521b\u5efa"

    goto :goto_11e

    :cond_11c
    const-string p0, "\u65f6\u95f4\u6bb5\u5df2\u4fdd\u5b58"

    .line 787
    :goto_11e
    invoke-static {v1, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    :goto_121
    return-void

    :pswitch_data_122
    .packed-switch 0x0
        :pswitch_e
    .end packed-switch
.end method
