.class public final synthetic Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic f$0:Landroid/widget/EditText;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$2:Lcom/etherealnymph/courseflow/Store$Course;

.field public final synthetic f$3:Landroid/widget/EditText;

.field public final synthetic f$4:Landroid/widget/EditText;

.field public final synthetic f$5:Landroid/widget/EditText;

.field public final synthetic f$6:Z

.field public final synthetic f$7:Lcom/etherealnymph/courseflow/Store$Vault;

.field public final synthetic f$8:Lcom/etherealnymph/courseflow/Store;

.field public final synthetic f$9:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>(Landroid/widget/EditText;Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Course;Landroid/widget/EditText;Landroid/widget/EditText;Landroid/widget/EditText;ZLcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 11

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$0:Landroid/widget/EditText;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$1:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$2:Lcom/etherealnymph/courseflow/Store$Course;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$3:Landroid/widget/EditText;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$4:Landroid/widget/EditText;

    iput-object p6, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$5:Landroid/widget/EditText;

    iput-boolean p7, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$6:Z

    iput-object p8, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$7:Lcom/etherealnymph/courseflow/Store$Vault;

    iput-object p9, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$8:Lcom/etherealnymph/courseflow/Store;

    iput-object p10, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$9:Lcom/etherealnymph/courseflow/Sheet;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 9

    .line 251
    iget-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$0:Landroid/widget/EditText;

    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    .line 252
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    iget-object v2, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$1:Lcom/etherealnymph/courseflow/MainActivity;

    if-eqz v1, :cond_20

    const-string p0, "\u8bf7\u586b\u5199\u8bfe\u7a0b\u540d\u79f0"

    .line 253
    invoke-static {v2, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    .line 254
    invoke-virtual {p1}, Landroid/view/View;->requestFocus()Z

    goto/16 :goto_d3

    .line 257
    :cond_20
    iget-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$2:Lcom/etherealnymph/courseflow/Store$Course;

    iget-object v1, p1, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_31

    const-string p0, "\u8bf7\u81f3\u5c11\u6dfb\u52a0\u4e00\u4e2a\u4e0a\u8bfe\u65f6\u95f4"

    .line 258
    invoke-static {v2, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    goto/16 :goto_d3

    .line 261
    :cond_31
    iput-object v0, p1, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    .line 262
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$3:Landroid/widget/EditText;

    invoke-virtual {v0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    iput-object v0, p1, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    .line 263
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$4:Landroid/widget/EditText;

    invoke-virtual {v0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    iput-object v0, p1, Lcom/etherealnymph/courseflow/Store$Course;->location:Ljava/lang/String;

    .line 264
    iget-object v0, p1, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->clear()V

    .line 265
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$5:Landroid/widget/EditText;

    invoke-virtual {v0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object v0

    const-string v1, "[\u3001,\uff0c;\uff1b/]+"

    invoke-virtual {v0, v1}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v0

    array-length v1, v0

    const/4 v3, 0x0

    move v4, v3

    :goto_6b
    if-ge v4, v1, :cond_85

    aget-object v5, v0, v4

    .line 266
    invoke-virtual {v5}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v6}, Ljava/lang/String;->isEmpty()Z

    move-result v6

    if-nez v6, :cond_82

    iget-object v6, p1, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v5}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v6, v5}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_82
    add-int/lit8 v4, v4, 0x1

    goto :goto_6b

    :cond_85
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$6:Z

    iget-object v1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$7:Lcom/etherealnymph/courseflow/Store$Vault;

    if-eqz v0, :cond_93

    .line 268
    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v1, Ljava/util/ArrayList;

    invoke-virtual {v1, p1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_bc

    .line 270
    :cond_93
    :goto_93
    iget-object v4, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v4, Ljava/util/ArrayList;

    invoke-virtual {v4}, Ljava/util/ArrayList;->size()I

    move-result v4

    if-ge v3, v4, :cond_bc

    .line 271
    iget-object v4, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v4, Ljava/util/ArrayList;

    invoke-virtual {v4, v3}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/etherealnymph/courseflow/Store$Course;

    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    iget-object v5, p1, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    invoke-virtual {v4, v5}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-eqz v4, :cond_b9

    .line 272
    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v1, Ljava/util/ArrayList;

    invoke-virtual {v1, v3, p1}, Ljava/util/ArrayList;->set(ILjava/lang/Object;)Ljava/lang/Object;

    goto :goto_bc

    :cond_b9
    add-int/lit8 v3, v3, 0x1

    goto :goto_93

    .line 277
    :cond_bc
    :goto_bc
    iget-object p1, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$8:Lcom/etherealnymph/courseflow/Store;

    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 278
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda1;->f$9:Lcom/etherealnymph/courseflow/Sheet;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 279
    invoke-virtual {v2}, Lcom/etherealnymph/courseflow/MainActivity;->refresh()V

    if-eqz v0, :cond_ce

    const-string p0, "\u8bfe\u7a0b\u5df2\u6dfb\u52a0"

    goto :goto_d0

    :cond_ce
    const-string p0, "\u8bfe\u7a0b\u5df2\u66f4\u65b0"

    .line 280
    :goto_d0
    invoke-static {v2, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    :goto_d3
    return-void
.end method
