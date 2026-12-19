.class public final Lcom/etherealnymph/courseflow/TodosScreen;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/etherealnymph/courseflow/MainActivity$Screen;


# instance fields
.field private final a:Lcom/etherealnymph/courseflow/MainActivity;

.field private contentHost:Landroid/widget/FrameLayout;

.field private filter:I

.field private listHost:Landroid/widget/LinearLayout;

.field private final openNew:Z

.field private final p:Lcom/etherealnymph/courseflow/Palette;

.field private query:Ljava/lang/String;

.field private root:Landroid/widget/LinearLayout;

.field private search:Landroid/widget/EditText;

.field private final store:Lcom/etherealnymph/courseflow/Store;


# direct methods
.method public static synthetic $r8$lambda$39cm1PO4_Xc_7_SGjD4psYkRx3U(Lcom/etherealnymph/courseflow/Store$Todo;Landroid/widget/TextView;I)V
    .registers 3

    .line 392
    iput p2, p0, Lcom/etherealnymph/courseflow/Store$Todo;->advanceMinutes:I

    .line 393
    invoke-static {p2}, Lcom/etherealnymph/courseflow/TodosScreen;->advanceLabel(I)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p1, p0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    return-void
.end method

.method public static $r8$lambda$59ByZlw2ybsM2Cldg08gZIn_n8g(Lcom/etherealnymph/courseflow/TodosScreen;)V
    .registers 8

    .line 509
    new-instance v0, Lcom/etherealnymph/courseflow/Sheet;

    .line 509
    iget-object v1, p0, Lcom/etherealnymph/courseflow/TodosScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    .line 509
    iget-object v2, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const-string v3, "\u5f85\u529e"

    const-string v4, "\u63d0\u9192\u4e0e\u6570\u636e"

    invoke-direct {v0, v2, v1, v3, v4}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    .line 510
    new-instance v1, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;

    const/4 v3, 0x0

    invoke-direct {v1, p0, v0, v3}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const-string v3, "\u8f7d\u5165\u793a\u4f8b\u5f85\u529e"

    const-string v4, "3 \u9879\u793a\u4f8b \u00b7 \u81ea\u52a8\u8bc6\u522b\u65f6\u95f4"

    const v5, 0x7f03001f

    invoke-static {v0, v5, v3, v4, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 515
    new-instance v1, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;

    const/4 v3, 0x1

    invoke-direct {v1, p0, v0, v3}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const-string v3, "\u5bfc\u5165\u6e05\u5355 JSON"

    const-string v4, "\u652f\u6301 todo_list \u683c\u5f0f\uff0c\u81ea\u52a8\u8bc6\u522b\u65f6\u95f4"

    const v6, 0x7f03000d

    invoke-static {v0, v6, v3, v4, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 520
    new-instance v1, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;

    const/4 v3, 0x2

    invoke-direct {v1, p0, v0, v3}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const-string v3, "\u5bfc\u5165\u7b14\u8bb0\u4e0e\u5f85\u529e\u5907\u4efd"

    const-string v4, "\u4ece courseflow.notes JSON \u5bfc\u5165"

    invoke-static {v0, v6, v3, v4, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 525
    new-instance v1, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;

    const/4 v3, 0x3

    invoke-direct {v1, p0, v0, v3}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const v3, 0x7f030023

    const-string v4, "\u5bfc\u51fa\u7b14\u8bb0\u4e0e\u5f85\u529e"

    const-string v6, "JSON \u5907\u4efd\uff0c\u5305\u542b\u79c1\u5bc6\u7b14\u8bb0\u5bc6\u6587"

    invoke-static {v0, v3, v4, v6, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 530
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->divider()V

    .line 532
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Pickers;->canPostNotifications(Landroid/content/Context;)Z

    move-result v1

    if-eqz v1, :cond_56

    const-string v1, "\u901a\u77e5\u6743\u9650\u5df2\u5f00\u542f"

    goto :goto_58

    :cond_56
    const-string v1, "\u901a\u77e5\u6743\u9650\u672a\u5f00\u542f"

    :goto_58
    new-instance v3, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;

    const/4 v4, 0x4

    invoke-direct {v3, p0, v0, v4}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const v4, 0x7f030005

    const-string v6, "\u901a\u77e5\u8bbe\u7f6e"

    .line 531
    invoke-static {v0, v4, v6, v1, v3}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 537
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Pickers;->canScheduleExact(Landroid/content/Context;)Z

    move-result v1

    if-eqz v1, :cond_6f

    const-string v1, "\u5df2\u5141\u8bb8\u7cbe\u786e\u95f9\u949f"

    goto :goto_71

    :cond_6f
    const-string v1, "\u672a\u6388\u6743\uff0c\u63d0\u9192\u53ef\u80fd\u7a0d\u6709\u5ef6\u8fdf"

    :goto_71
    new-instance v2, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;

    const/4 v3, 0x5

    invoke-direct {v2, p0, v0, v3}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const v3, 0x7f03000b

    const-string v4, "\u7cbe\u786e\u63d0\u9192"

    .line 536
    invoke-static {v0, v3, v4, v1, v2}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 541
    new-instance v1, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;

    const/4 v2, 0x6

    invoke-direct {v1, p0, v0, v2}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;I)V

    const-string p0, "\u53d1\u9001\u6d4b\u8bd5\u901a\u77e5"

    const-string v2, "\u7acb\u5373\u68c0\u67e5\u63d0\u9192\u662f\u5426\u53ef\u89c1"

    invoke-static {v0, v5, p0, v2, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->addAction(Lcom/etherealnymph/courseflow/Sheet;ILjava/lang/String;Ljava/lang/String;Ljava/lang/Runnable;)V

    .line 545
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method public static $r8$lambda$5ZHraGnynoP8N3VtiErA8k4M6dU(Lcom/etherealnymph/courseflow/TodosScreen;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/Store$Todo;Lcom/etherealnymph/courseflow/RichEditText;Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;ZLcom/etherealnymph/courseflow/Sheet;)V
    .registers 12

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 445
    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    .line 446
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    iget-object v2, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    if-eqz v1, :cond_21

    const-string p0, "\u8bf7\u586b\u5199\u5f85\u529e\u4e8b\u9879"

    .line 447
    invoke-static {v2, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    .line 448
    invoke-virtual {p1}, Landroid/view/View;->requestFocus()Z

    goto/16 :goto_fb

    .line 451
    :cond_21
    iput-object v0, p2, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    .line 452
    invoke-virtual {p3}, Lcom/etherealnymph/courseflow/RichEditText;->getMarkup()Ljava/lang/String;

    move-result-object p1

    iput-object p1, p2, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    .line 453
    invoke-virtual {p4}, Lcom/etherealnymph/courseflow/RichEditorHelper;->attachments()Ljava/util/ArrayList;

    move-result-object p1

    iput-object p1, p2, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    .line 454
    iget-boolean p1, p5, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->userTouched:Z

    const-wide/16 p3, 0x0

    if-nez p1, :cond_58

    .line 455
    iget-object p1, p2, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    iget-object v0, p2, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p1, " "

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1}, Lcom/etherealnymph/courseflow/TimeTextParser;->parse(Ljava/lang/String;)J

    move-result-wide v0

    cmp-long p1, v0, p3

    if-lez p1, :cond_58

    .line 456
    invoke-virtual {p5, v0, v1}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->setMoment(J)V

    .line 622
    :cond_58
    iget-boolean p1, p6, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->enabled:Z

    if-eqz p1, :cond_67

    .line 622
    iget-object p1, p6, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->date:Ljava/time/LocalDate;

    iget v0, p6, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->hour:I

    iget p6, p6, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->minute:I

    invoke-static {p1, v0, p6}, Lcom/etherealnymph/courseflow/Dates;->at(Ljava/time/LocalDate;II)J

    move-result-wide v0

    goto :goto_68

    :cond_67
    move-wide v0, p3

    .line 458
    :goto_68
    iput-wide v0, p2, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    .line 622
    iget-boolean p1, p5, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->enabled:Z

    if-eqz p1, :cond_79

    iget-object p1, p5, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->date:Ljava/time/LocalDate;

    iget p6, p5, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->hour:I

    iget p5, p5, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->minute:I

    invoke-static {p1, p6, p5}, Lcom/etherealnymph/courseflow/Dates;->at(Ljava/time/LocalDate;II)J

    move-result-wide p5

    goto :goto_7a

    :cond_79
    move-wide p5, p3

    .line 459
    :goto_7a
    iput-wide p5, p2, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    const/4 p1, 0x0

    .line 460
    iget-object p5, p0, Lcom/etherealnymph/courseflow/TodosScreen;->store:Lcom/etherealnymph/courseflow/Store;

    if-eqz p7, :cond_89

    iget-object p6, p5, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p6, p6, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {p6, p2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_b3

    :cond_89
    move p6, p1

    .line 462
    :goto_8a
    iget-object v0, p5, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v0

    if-ge p6, v0, :cond_b3

    .line 463
    iget-object v0, p5, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v0, p6}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$Todo;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    iget-object v1, p2, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_b0

    .line 464
    iget-object v0, p5, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v0, p6, p2}, Ljava/util/ArrayList;->set(ILjava/lang/Object;)Ljava/lang/Object;

    goto :goto_b3

    :cond_b0
    add-int/lit8 p6, p6, 0x1

    goto :goto_8a

    .line 469
    :cond_b3
    :goto_b3
    invoke-virtual {p5}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 470
    iget-boolean p5, p2, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz p5, :cond_be

    invoke-static {v2, p2}, Lcom/etherealnymph/courseflow/Pickers;->cancel(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;)V

    goto :goto_c1

    .line 471
    :cond_be
    invoke-static {v2, p2}, Lcom/etherealnymph/courseflow/Pickers;->schedule(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Todo;)V

    .line 472
    :goto_c1
    iget-wide p5, p2, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    cmp-long v0, p5, p3

    if-lez v0, :cond_cf

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    cmp-long p5, p5, v0

    if-lez p5, :cond_dd

    :cond_cf
    iget-wide p5, p2, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    cmp-long p2, p5, p3

    if-lez p2, :cond_e2

    .line 473
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide p2

    cmp-long p2, p5, p2

    if-gtz p2, :cond_e2

    :cond_dd
    const-string p2, "\u6709\u63d0\u9192\u65f6\u95f4\u5df2\u7ecf\u8fc7\u53bb\uff0c\u8be5\u63d0\u9192\u4e0d\u4f1a\u5f39\u7a97"

    .line 474
    invoke-static {v2, p2}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    .line 476
    :cond_e2
    invoke-virtual {p8}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 477
    invoke-static {v2}, Lcom/etherealnymph/courseflow/Pickers;->canPostNotifications(Landroid/content/Context;)Z

    move-result p2

    if-nez p2, :cond_ee

    invoke-virtual {v2, p1}, Lcom/etherealnymph/courseflow/MainActivity;->maybeAskNotifications(Z)V

    .line 478
    :cond_ee
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->rebuildAll()V

    if-eqz p7, :cond_f6

    const-string p0, "\u5f85\u529e\u5df2\u6dfb\u52a0"

    goto :goto_f8

    :cond_f6
    const-string p0, "\u5f85\u529e\u5df2\u66f4\u65b0"

    .line 479
    :goto_f8
    invoke-static {v2, p0}, Lcom/etherealnymph/courseflow/Ui;->toast(Landroid/content/Context;Ljava/lang/String;)V

    :goto_fb
    return-void
.end method

.method public static synthetic $r8$lambda$6XyyAHJoa83LC3_xsp5jblwYs2M(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 512
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 513
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->importBuiltInTodos()V

    return-void
.end method

.method public static synthetic $r8$lambda$928eu1Z4bgAUstdhL-7pvSYK1kI(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;)V
    .registers 2

    .line 336
    invoke-direct {p0, p1}, Lcom/etherealnymph/courseflow/TodosScreen;->editTodo(Lcom/etherealnymph/courseflow/Store$Todo;)V

    return-void
.end method

.method public static synthetic $r8$lambda$AkICsdhF6Rh2D6jGNyC0xS4oZ3k(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 11

    .line 484
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 484
    iget-object v1, p0, Lcom/etherealnymph/courseflow/TodosScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u5220\u9664\u8fd9\u9879\u5f85\u529e\uff1f"

    iget-object v3, p1, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    new-instance v4, Ljava/lang/StringBuilder;

    const-string v5, "\u300c"

    invoke-direct {v4, v5}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v3, "\u300d\u7684\u63d0\u9192\u4e5f\u4f1a\u53d6\u6d88\u3002"

    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    const-string v4, "\u5220\u9664"

    const/4 v5, 0x1

    new-instance v6, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;

    const/4 v7, 0x3

    invoke-direct {v6, p0, p1, p2, v7}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda10;-><init>(Lcom/etherealnymph/courseflow/MainActivity$Screen;Ljava/lang/Object;Lcom/etherealnymph/courseflow/Sheet;I)V

    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void
.end method

.method public static synthetic $r8$lambda$CJfaOtBOjqDHW7Bp3lBQTlnNdjk(Lcom/etherealnymph/courseflow/TodosScreen;)V
    .registers 2

    const/4 v0, 0x0

    .line 219
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/TodosScreen;->editTodo(Lcom/etherealnymph/courseflow/Store$Todo;)V

    return-void
.end method

.method public static synthetic $r8$lambda$DFAZ1H-ZXLfjSVHCDO6X5jDUzyU(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;I[Landroid/widget/TextView;)V
    .registers 8

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 437
    iput p2, p1, Lcom/etherealnymph/courseflow/Store$Todo;->priority:I

    const/4 p1, 0x0

    move v0, p1

    :goto_7
    const/4 v1, 0x3

    if-ge v0, v1, :cond_19

    .line 438
    aget-object v1, p3, v0

    if-ne v0, p2, :cond_10

    const/4 v2, 0x1

    goto :goto_11

    :cond_10
    move v2, p1

    :goto_11
    iget-object v3, p0, Lcom/etherealnymph/courseflow/TodosScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {v1, v2, v3}, Lcom/etherealnymph/courseflow/Ui;->setChipSelected(Landroid/widget/TextView;ZLcom/etherealnymph/courseflow/Palette;)V

    add-int/lit8 v0, v0, 0x1

    goto :goto_7

    :cond_19
    return-void
.end method

.method public static synthetic $r8$lambda$FBH7b4ucnV-rU7nMiHjw05BWEQs(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 522
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 523
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->importNotes()V

    return-void
.end method

.method public static synthetic $r8$lambda$MBPFGBnuofsWsYdwjNB_ErL3Xjs(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 542
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 543
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->testNotification()V

    return-void
.end method

.method public static synthetic $r8$lambda$QF4cD8kS-hjkInuBWu8O1iZvds0(Lcom/etherealnymph/courseflow/TodosScreen;I)V
    .registers 2

    .line 150
    iput p1, p0, Lcom/etherealnymph/courseflow/TodosScreen;->filter:I

    .line 151
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->rebuildAll()V

    return-void
.end method

.method public static $r8$lambda$XOXie8DyO4pmZEocypFXFg6rJVg(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;)V
    .registers 4

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 500
    iget-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    xor-int/lit8 v0, v0, 0x1

    iput-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v0, :cond_10

    .line 501
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    goto :goto_12

    :cond_10
    const-wide/16 v0, 0x0

    :goto_12
    iput-wide v0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->doneAt:J

    .line 502
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->store:Lcom/etherealnymph/courseflow/Store;

    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 503
    iget-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    iget-object v1, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    if-eqz v0, :cond_23

    invoke-static {v1, p1}, Lcom/etherealnymph/courseflow/Pickers;->cancel(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;)V

    goto :goto_26

    .line 504
    :cond_23
    invoke-static {v1, p1}, Lcom/etherealnymph/courseflow/Pickers;->schedule(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Todo;)V

    .line 505
    :goto_26
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->rebuildAll()V

    return-void
.end method

.method public static synthetic $r8$lambda$Yb9NFfJz3CE7e8vAMu_xW1deJOg(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;Landroid/widget/TextView;)V
    .registers 11

    .line 390
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 390
    iget-object v1, p0, Lcom/etherealnymph/courseflow/TodosScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v2, "\u63d0\u524d\u63d0\u9192"

    const-string v3, "\u5206\u949f"

    const/4 v4, 0x0

    const/16 v5, 0x168

    iget v6, p1, Lcom/etherealnymph/courseflow/Store$Todo;->advanceMinutes:I

    new-instance v7, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;

    const/4 p0, 0x2

    invoke-direct {v7, p1, p2, p0}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda9;-><init>(Ljava/lang/Object;Landroid/widget/TextView;I)V

    invoke-static/range {v0 .. v7}, Lcom/etherealnymph/courseflow/Pickers;->number(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;IIILcom/etherealnymph/courseflow/Pickers$OnNumber;)V

    return-void
.end method

.method public static synthetic $r8$lambda$_8sJO8532WxRY8o1F7U0h1f2E30(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 7

    .line 486
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 486
    invoke-static {v0, p1}, Lcom/etherealnymph/courseflow/Pickers;->cancel(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Todo;)V

    .line 487
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    new-instance v2, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;

    const/4 v3, 0x4

    invoke-direct {v2, v3, p1}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda11;-><init>(ILjava/lang/Object;)V

    invoke-virtual {v1, v2}, Ljava/util/ArrayList;->removeIf(Ljava/util/function/Predicate;)Z

    .line 488
    invoke-virtual {v0}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 489
    invoke-virtual {p2}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 490
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->rebuildAll()V

    return-void
.end method

.method public static synthetic $r8$lambda$_HyfTE2apdhlLlI98W5AgvVB9Vk(Lcom/etherealnymph/courseflow/TodosScreen;)V
    .registers 2

    const/4 v0, 0x0

    .line 50
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/TodosScreen;->editTodo(Lcom/etherealnymph/courseflow/Store$Todo;)V

    return-void
.end method

.method public static synthetic $r8$lambda$cmzsZM1IVZsLtm6FuKoG2RGhITc(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 533
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 534
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->openNotificationSettings()V

    return-void
.end method

.method public static synthetic $r8$lambda$hhCzY9y1QzMUbO2c2n_73MjPMqQ(Lcom/etherealnymph/courseflow/TodosScreen;)V
    .registers 2

    const/4 v0, 0x0

    .line 91
    invoke-direct {p0, v0}, Lcom/etherealnymph/courseflow/TodosScreen;->editTodo(Lcom/etherealnymph/courseflow/Store$Todo;)V

    return-void
.end method

.method public static synthetic $r8$lambda$o6jY-vMpAZuyJVYCDGl2QEkSdgw(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;Landroid/widget/TextView;)V
    .registers 4

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 399
    iget-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->advanceAlarm:Z

    xor-int/lit8 v0, v0, 0x1

    iput-boolean v0, p1, Lcom/etherealnymph/courseflow/Store$Todo;->advanceAlarm:Z

    .line 400
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {p2, v0, p0}, Lcom/etherealnymph/courseflow/Ui;->setChipSelected(Landroid/widget/TextView;ZLcom/etherealnymph/courseflow/Palette;)V

    return-void
.end method

.method public static synthetic $r8$lambda$uBgbBapwlDUEuba1ti-2XePekaA(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 527
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 528
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->exportNotes()V

    return-void
.end method

.method public static synthetic $r8$lambda$y415aJbI8rb5nnJ5hDchkCp5bb8(Lcom/etherealnymph/courseflow/TodosScreen;)V
    .registers 2

    .line 126
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/4 v0, 0x1

    .line 126
    invoke-virtual {p0, v0}, Lcom/etherealnymph/courseflow/MainActivity;->maybeAskNotifications(Z)V

    return-void
.end method

.method public static synthetic $r8$lambda$yii48Dp7DxGMoOb_05xlp6cz11o(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 517
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 518
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->importTodoList()V

    return-void
.end method

.method public static synthetic $r8$lambda$z-zBguOaTaJQ0nXgEH5y_YBP1FQ(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 538
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    .line 539
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/MainActivity;->openExactAlarmSettings()V

    return-void
.end method

.method static bridge synthetic -$$Nest$fgeta(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/MainActivity;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetp(Lcom/etherealnymph/courseflow/TodosScreen;)Lcom/etherealnymph/courseflow/Palette;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fputquery(Lcom/etherealnymph/courseflow/TodosScreen;Ljava/lang/String;)V
    .registers 2

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen;->query:Ljava/lang/String;

    return-void
.end method

.method static bridge synthetic -$$Nest$mrenderList(Lcom/etherealnymph/courseflow/TodosScreen;)V
    .registers 1

    invoke-direct {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->renderList()V

    return-void
.end method

.method public constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Z)V
    .registers 4

    .line 39
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const-string v0, ""

    .line 36
    iput-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->query:Ljava/lang/String;

    const/4 v0, 0x0

    .line 37
    iput v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->filter:I

    .line 40
    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    .line 41
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->store()Lcom/etherealnymph/courseflow/Store;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->store:Lcom/etherealnymph/courseflow/Store;

    .line 42
    invoke-virtual {p1}, Lcom/etherealnymph/courseflow/MainActivity;->palette()Lcom/etherealnymph/courseflow/Palette;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    .line 43
    iput-boolean p2, p0, Lcom/etherealnymph/courseflow/TodosScreen;->openNew:Z

    return-void
.end method

.method private static advanceLabel(I)Ljava/lang/String;
    .registers 3

    if-gtz p0, :cond_5

    const-string p0, "\u5173\u95ed\u63d0\u524d\u63d0\u9192"

    return-object p0

    .line 647
    :cond_5
    rem-int/lit8 v0, p0, 0x3c

    const-string v1, "\u63d0\u524d "

    if-nez v0, :cond_1f

    div-int/lit8 p0, p0, 0x3c

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p0, " \u5c0f\u65f6"

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0

    .line 648
    :cond_1f
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p0, " \u5206\u949f"

    invoke-virtual {v0, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private count(Z)I
    .registers 4

    .line 164
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p0

    const/4 v0, 0x0

    :cond_b
    :goto_b
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_1e

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Todo;

    iget-boolean v1, v1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-ne v1, p1, :cond_b

    add-int/lit8 v0, v0, 0x1

    goto :goto_b

    :cond_1e
    return v0
.end method

.method private editTodo(Lcom/etherealnymph/courseflow/Store$Todo;)V
    .registers 25

    move-object/from16 v10, p0

    move-object/from16 v0, p1

    const/4 v1, 0x1

    const/4 v2, 0x0

    if-nez v0, :cond_a

    move v11, v1

    goto :goto_b

    :cond_a
    move v11, v2

    .line 342
    :goto_b
    new-instance v12, Lcom/etherealnymph/courseflow/Store$Todo;

    invoke-direct {v12}, Lcom/etherealnymph/courseflow/Store$Todo;-><init>()V

    if-eqz v11, :cond_49

    const-string v0, "todo"

    .line 344
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    iput-object v0, v12, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    .line 345
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v3

    iput-wide v3, v12, Lcom/etherealnymph/courseflow/Store$Todo;->createdAt:J

    .line 346
    invoke-static {}, Ljava/time/LocalTime;->now()Ljava/time/LocalTime;

    move-result-object v0

    invoke-virtual {v0}, Ljava/time/LocalTime;->getHour()I

    move-result v0

    const/16 v3, 0x16

    if-lt v0, v3, :cond_3d

    .line 348
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v0

    const-wide/16 v3, 0x1

    invoke-virtual {v0, v3, v4}, Ljava/time/LocalDate;->plusDays(J)Ljava/time/LocalDate;

    move-result-object v0

    const/16 v1, 0x9

    invoke-static {v0, v1, v2}, Lcom/etherealnymph/courseflow/Dates;->at(Ljava/time/LocalDate;II)J

    move-result-wide v0

    goto :goto_46

    .line 349
    :cond_3d
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v3

    add-int/2addr v0, v1

    invoke-static {v3, v0, v2}, Lcom/etherealnymph/courseflow/Dates;->at(Ljava/time/LocalDate;II)J

    move-result-wide v0

    :goto_46
    iput-wide v0, v12, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    goto :goto_7a

    .line 351
    :cond_49
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    iput-object v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    .line 352
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    iput-object v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    .line 353
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    iput-object v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    .line 354
    iget-wide v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    iput-wide v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    .line 355
    iget-wide v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    iput-wide v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    .line 356
    iget-boolean v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    iput-boolean v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    .line 357
    iget-wide v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->createdAt:J

    iput-wide v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->createdAt:J

    .line 358
    iget-wide v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->doneAt:J

    iput-wide v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->doneAt:J

    .line 359
    iget v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->priority:I

    iput v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->priority:I

    .line 360
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    if-eqz v1, :cond_7a

    new-instance v1, Ljava/util/ArrayList;

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    invoke-direct {v1, v0}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V

    iput-object v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    .line 362
    :cond_7a
    :goto_7a
    new-instance v13, Lcom/etherealnymph/courseflow/Sheet;

    if-eqz v11, :cond_81

    const-string v0, "\u65b0\u5efa\u5f85\u529e"

    goto :goto_83

    :cond_81
    const-string v0, "\u7f16\u8f91\u5f85\u529e"

    :goto_83
    iget-object v14, v10, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    iget-object v15, v10, Lcom/etherealnymph/courseflow/TodosScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    const-string v1, "\u652f\u6301\u8d77\u6b62\u63d0\u9192\u4e0e\u7b80\u6613\u683c\u5f0f\u6807\u8bb0"

    invoke-direct {v13, v14, v15, v0, v1}, Lcom/etherealnymph/courseflow/Sheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;)V

    const-string v0, "\u8981\u5b8c\u6210\u4ec0\u4e48\uff1f"

    .line 364
    invoke-static {v14, v0, v15}, Lcom/etherealnymph/courseflow/Ui;->input(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/EditText;

    move-result-object v8

    .line 365
    iget-object v0, v12, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    invoke-virtual {v8, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const-string v0, "\u4e8b\u9879"

    .line 366
    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 367
    invoke-virtual {v13, v8}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 368
    new-instance v9, Lcom/etherealnymph/courseflow/RichEditText;

    iget-object v0, v12, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    invoke-direct {v9, v14, v15, v0}, Lcom/etherealnymph/courseflow/RichEditText;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Ljava/util/ArrayList;)V

    const-string v0, "\u5907\u6ce8"

    .line 369
    invoke-virtual {v9, v0}, Landroid/widget/TextView;->setHint(Ljava/lang/CharSequence;)V

    const/high16 v1, 0x42dc0000    # 110.0f

    .line 370
    invoke-static {v14, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-virtual {v9, v1}, Landroid/widget/TextView;->setMinHeight(I)V

    .line 371
    iget-object v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    invoke-virtual {v9, v1}, Lcom/etherealnymph/courseflow/RichEditText;->setMarkup(Ljava/lang/String;)V

    .line 372
    new-instance v7, Lcom/etherealnymph/courseflow/RichEditorHelper;

    iget-object v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    invoke-direct {v7, v14, v9, v1}, Lcom/etherealnymph/courseflow/RichEditorHelper;-><init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/RichEditText;Ljava/util/ArrayList;)V

    .line 373
    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 374
    invoke-virtual {v7}, Lcom/etherealnymph/courseflow/RichEditorHelper;->toolbar()Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 375
    invoke-virtual {v13, v9}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 376
    invoke-virtual {v7}, Lcom/etherealnymph/courseflow/RichEditorHelper;->strip()Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 377
    invoke-virtual {v7}, Lcom/etherealnymph/courseflow/RichEditorHelper;->preview()Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 379
    new-instance v6, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;

    const-string v2, "\u5f00\u59cb\u63d0\u9192"

    iget-wide v3, v12, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    .line 380
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v5

    const/16 v16, 0x13

    const/16 v17, 0x1e

    move-object v0, v6

    move-object/from16 v1, p0

    move/from16 v18, v11

    move-object v11, v6

    move/from16 v6, v16

    move-object/from16 v16, v7

    move/from16 v7, v17

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Ljava/lang/String;JLjava/time/LocalDate;II)V

    .line 381
    new-instance v7, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;

    const-string v2, "\u622a\u6b62\u65f6\u95f4"

    iget-wide v3, v12, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    .line 382
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v5

    const/16 v6, 0x15

    const/16 v17, 0x0

    move-object v0, v7

    move-object/from16 p1, v9

    move-object v9, v7

    move/from16 v7, v17

    invoke-direct/range {v0 .. v7}, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Ljava/lang/String;JLjava/time/LocalDate;II)V

    .line 614
    iget-object v0, v11, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->root:Landroid/widget/LinearLayout;

    .line 383
    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 614
    iget-object v0, v9, Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;->root:Landroid/widget/LinearLayout;

    .line 384
    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    const-string v0, "\u63d0\u524d\u63d0\u9192"

    .line 386
    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 387
    invoke-static {v14}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    .line 388
    iget v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->advanceMinutes:I

    .line 389
    invoke-static {v1}, Lcom/etherealnymph/courseflow/TodosScreen;->advanceLabel(I)Ljava/lang/String;

    move-result-object v1

    .line 388
    invoke-static {v14, v1, v15}, Lcom/etherealnymph/courseflow/Ui;->secondaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v1

    .line 390
    new-instance v2, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda3;

    const/4 v3, 0x0

    invoke-direct {v2, v10, v12, v1, v3}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;Landroid/widget/TextView;I)V

    invoke-virtual {v1, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const/4 v7, -0x2

    const/high16 v6, 0x3f800000    # 1.0f

    .line 0
    invoke-static {v3, v7, v6, v0, v1}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    const-string v1, "\u54cd\u94c3"

    .line 397
    iget-boolean v2, v12, Lcom/etherealnymph/courseflow/Store$Todo;->advanceAlarm:Z

    invoke-static {v14, v1, v15, v2}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v1

    .line 398
    new-instance v2, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda3;

    const/4 v3, 0x1

    invoke-direct {v2, v10, v12, v1, v3}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;Landroid/widget/TextView;I)V

    invoke-virtual {v1, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 402
    invoke-virtual {v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 403
    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 405
    iget v0, v15, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const-string v1, ""

    const/high16 v2, 0x41280000    # 10.5f

    const/4 v3, 0x0

    invoke-static {v14, v1, v2, v0, v3}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v5

    const/high16 v0, 0x40c00000    # 6.0f

    .line 406
    invoke-static {v14, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v0

    invoke-virtual {v5, v3, v0, v3, v3}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 407
    invoke-virtual {v13, v5}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    .line 408
    new-instance v0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;

    move-object v1, v0

    move-object v2, v9

    move-object v3, v8

    move-object/from16 v4, p1

    move/from16 v19, v6

    move/from16 v6, v17

    invoke-direct/range {v1 .. v6}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    .line 417
    new-instance v1, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda5;

    const/4 v2, 0x0

    invoke-direct {v1, v0, v2}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda5;-><init>(Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;I)V

    move-object/from16 v6, p1

    invoke-virtual {v6, v1}, Landroid/view/View;->setOnFocusChangeListener(Landroid/view/View$OnFocusChangeListener;)V

    .line 420
    new-instance v1, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda5;

    const/4 v2, 0x1

    invoke-direct {v1, v0, v2}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda5;-><init>(Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;I)V

    invoke-virtual {v8, v1}, Landroid/view/View;->setOnFocusChangeListener(Landroid/view/View$OnFocusChangeListener;)V

    const-string v0, "\u4f18\u5148\u7ea7"

    .line 424
    invoke-virtual {v13, v0}, Lcom/etherealnymph/courseflow/Sheet;->label(Ljava/lang/String;)V

    .line 425
    invoke-static {v14}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    const-string v0, "\u91cd\u8981"

    const-string v1, "\u666e\u901a"

    const-string v2, "\u4f18\u5148"

    .line 426
    filled-new-array {v1, v2, v0}, [Ljava/lang/String;

    move-result-object v17

    const/4 v0, 0x3

    new-array v4, v0, [Landroid/widget/TextView;

    const/4 v1, 0x0

    move v2, v7

    move v7, v1

    move/from16 v1, v19

    :goto_1a6
    if-ge v7, v0, :cond_1f6

    .line 430
    aget-object v0, v17, v7

    iget v3, v12, Lcom/etherealnymph/courseflow/Store$Todo;->priority:I

    if-ne v3, v7, :cond_1b0

    const/4 v3, 0x1

    goto :goto_1b1

    :cond_1b0
    const/4 v3, 0x0

    :goto_1b1
    invoke-static {v14, v0, v15, v3}, Lcom/etherealnymph/courseflow/Ui;->chip(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/TextView;

    move-result-object v3

    .line 431
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v10, 0x0

    invoke-direct {v0, v10, v2, v1}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    const/4 v1, 0x2

    if-ne v7, v1, :cond_1c0

    const/4 v1, 0x0

    goto :goto_1c2

    :cond_1c0
    const/high16 v1, 0x40800000    # 4.0f

    .line 433
    :goto_1c2
    invoke-static {v14, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    iput v1, v0, Landroid/widget/LinearLayout$LayoutParams;->rightMargin:I

    .line 434
    invoke-virtual {v5, v3, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 435
    aput-object v3, v4, v7

    .line 436
    new-instance v10, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;

    const/16 v19, 0x2

    const/16 v20, 0x3

    move-object v0, v10

    move-object/from16 v1, p0

    move-object v2, v12

    move-object/from16 v21, v3

    move v3, v7

    move-object/from16 v22, v4

    move-object/from16 p1, v11

    move-object v11, v5

    move/from16 v5, v19

    invoke-direct/range {v0 .. v5}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/MainActivity$Screen;Ljava/lang/Object;ILjava/lang/Object;I)V

    move-object/from16 v0, v21

    invoke-virtual {v0, v10}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    add-int/lit8 v7, v7, 0x1

    const/4 v2, -0x2

    const/high16 v1, 0x3f800000    # 1.0f

    move-object/from16 v10, p0

    move-object v5, v11

    move/from16 v0, v20

    move-object/from16 v11, p1

    goto :goto_1a6

    :cond_1f6
    move-object/from16 p1, v11

    move-object v11, v5

    .line 441
    invoke-virtual {v13, v11}, Lcom/etherealnymph/courseflow/Sheet;->add(Landroid/view/View;)V

    if-eqz v18, :cond_201

    const-string v0, "\u6dfb\u52a0\u5f85\u529e"

    goto :goto_203

    :cond_201
    const-string v0, "\u4fdd\u5b58\u4fee\u6539"

    .line 443
    :goto_203
    invoke-static {v14, v0, v15}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v10

    .line 444
    new-instance v11, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;

    move-object v0, v11

    move-object/from16 v1, p0

    move-object v2, v8

    move-object v3, v12

    move-object v4, v6

    move-object/from16 v5, v16

    move-object v6, v9

    move-object/from16 v7, p1

    move/from16 v8, v18

    move-object v9, v13

    invoke-direct/range {v0 .. v9}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Landroid/widget/EditText;Lcom/etherealnymph/courseflow/Store$Todo;Lcom/etherealnymph/courseflow/RichEditText;Lcom/etherealnymph/courseflow/RichEditorHelper;Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;Lcom/etherealnymph/courseflow/TodosScreen$ReminderBlock;ZLcom/etherealnymph/courseflow/Sheet;)V

    invoke-virtual {v10, v11}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    if-nez v18, :cond_235

    const-string v0, "\u5220\u9664"

    .line 483
    invoke-static {v14, v0, v15}, Lcom/etherealnymph/courseflow/Ui;->dangerButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v0

    .line 484
    new-instance v1, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;

    const/16 v2, 0x10

    move-object/from16 v3, p0

    invoke-direct {v1, v3, v12, v13, v2}, Lcom/etherealnymph/courseflow/Pickers$$ExternalSyntheticLambda2;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 492
    invoke-virtual {v13, v0, v10}, Lcom/etherealnymph/courseflow/Sheet;->actions(Landroid/widget/TextView;Landroid/widget/TextView;)V

    goto :goto_23c

    .line 494
    :cond_235
    invoke-virtual {v13}, Lcom/etherealnymph/courseflow/Sheet;->footer()Landroid/widget/LinearLayout;

    move-result-object v0

    invoke-virtual {v0, v10}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 496
    :goto_23c
    invoke-virtual {v13}, Lcom/etherealnymph/courseflow/Sheet;->show()V

    return-void
.end method

.method private static isOverdue(Lcom/etherealnymph/courseflow/Store$Todo;)Z
    .registers 5

    .line 652
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-nez v0, :cond_16

    iget-wide v0, p0, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    const-wide/16 v2, 0x0

    cmp-long p0, v0, v2

    if-lez p0, :cond_16

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v2

    cmp-long p0, v0, v2

    if-gez p0, :cond_16

    const/4 p0, 0x1

    goto :goto_17

    :cond_16
    const/4 p0, 0x0

    :goto_17
    return p0
.end method

.method private rebuildAll()V
    .registers 16

    .line 55
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->root:Landroid/widget/LinearLayout;

    if-nez v0, :cond_5

    return-void

    .line 56
    :cond_5
    invoke-virtual {v0}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 57
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->root:Landroid/widget/LinearLayout;

    .line 75
    iget-object v1, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    const/high16 v3, 0x41a00000    # 20.0f

    .line 76
    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/high16 v5, 0x41000000    # 8.0f

    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/4 v6, 0x0

    invoke-virtual {v2, v4, v5, v3, v6}, Landroid/view/View;->setPadding(IIII)V

    .line 77
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    .line 78
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v4

    const-string v5, "\u5f85\u529e"

    .line 79
    iget-object v7, p0, Lcom/etherealnymph/courseflow/TodosScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {v1, v5, v7}, Lcom/etherealnymph/courseflow/Ui;->eyebrow(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v5

    invoke-virtual {v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 81
    iget-object v5, p0, Lcom/etherealnymph/courseflow/TodosScreen;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v8, v5, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v8, v8, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v8}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v8

    move v9, v6

    :cond_42
    :goto_42
    invoke-interface {v8}, Ljava/util/Iterator;->hasNext()Z

    move-result v10

    if-eqz v10, :cond_55

    invoke-interface {v8}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v10

    check-cast v10, Lcom/etherealnymph/courseflow/Store$Todo;

    iget-boolean v10, v10, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v10, :cond_42

    add-int/lit8 v9, v9, 0x1

    goto :goto_42

    .line 82
    :cond_55
    iget-object v8, v5, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v8, v8, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v8}, Ljava/util/ArrayList;->size()I

    move-result v8

    sub-int/2addr v8, v9

    .line 83
    new-instance v10, Ljava/lang/StringBuilder;

    invoke-direct {v10}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v10, v8}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v8, " \u9879\u5f85\u5b8c\u6210  \u00b7  "

    invoke-virtual {v10, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v10, v9}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v8, " \u9879\u5df2\u5b8c\u6210"

    invoke-virtual {v10, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v10}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v8

    const/high16 v10, 0x41380000    # 11.5f

    iget v11, v7, Lcom/etherealnymph/courseflow/Palette;->faint:I

    invoke-static {v1, v8, v10, v11, v6}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v8

    const/high16 v10, 0x40000000    # 2.0f

    .line 85
    invoke-static {v1, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-virtual {v8, v6, v10, v6, v6}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 86
    invoke-virtual {v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 87
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v10, -0x2

    const/high16 v12, 0x3f800000    # 1.0f

    invoke-direct {v8, v6, v10, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v3, v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const v4, 0x7f03001a

    .line 89
    iget v8, v7, Lcom/etherealnymph/courseflow/Palette;->primary:I

    const/4 v12, 0x1

    invoke-static {v1, v4, v8, v7, v12}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v4

    const-string v13, "\u65b0\u5efa\u5f85\u529e"

    .line 90
    invoke-virtual {v4, v13}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 91
    new-instance v13, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda1;

    invoke-direct {v13, p0, v12}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;I)V

    invoke-virtual {v4, v13}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 92
    invoke-virtual {v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const v4, 0x7f030015

    .line 93
    iget v12, v7, Lcom/etherealnymph/courseflow/Palette;->sub:I

    invoke-static {v1, v4, v12, v7, v6}, Lcom/etherealnymph/courseflow/Ui;->iconButton(Landroid/content/Context;IILcom/etherealnymph/courseflow/Palette;Z)Landroid/widget/ImageView;

    move-result-object v4

    const-string v6, "\u5f85\u529e\u64cd\u4f5c"

    .line 94
    invoke-virtual {v4, v6}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 95
    new-instance v6, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda1;

    const/4 v13, 0x2

    invoke-direct {v6, p0, v13}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;I)V

    invoke-virtual {v4, v6}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 96
    invoke-virtual {v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 97
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v6, -0x1

    invoke-direct {v4, v6, v10}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v2, v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 100
    iget-object v3, v5, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v3}, Ljava/util/ArrayList;->size()I

    move-result v3

    const/high16 v4, 0x40800000    # 4.0f

    const/high16 v10, 0x40400000    # 3.0f

    iget v13, v7, Lcom/etherealnymph/courseflow/Palette;->surfaceAlt:I

    if-lez v3, :cond_136

    .line 101
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    .line 102
    invoke-static {v1, v13, v10}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v10

    invoke-virtual {v3, v10}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 103
    new-instance v10, Landroid/widget/LinearLayout$LayoutParams;

    .line 104
    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-direct {v10, v6, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v4, 0x41500000    # 13.0f

    .line 105
    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/4 v14, 0x0

    invoke-virtual {v10, v14, v4, v14, v14}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 106
    invoke-virtual {v2, v3, v10}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 107
    new-instance v4, Landroid/view/View;

    invoke-direct {v4, v1}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    const/high16 v10, 0x40400000    # 3.0f

    .line 108
    invoke-static {v1, v8, v10}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v8

    invoke-virtual {v4, v8}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 109
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    int-to-float v10, v9

    invoke-direct {v8, v14, v6, v10}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v3, v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 111
    new-instance v4, Landroid/view/View;

    invoke-direct {v4, v1}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 112
    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    iget-object v10, v5, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v10, v10, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    .line 113
    invoke-virtual {v10}, Ljava/util/ArrayList;->size()I

    move-result v10

    sub-int/2addr v10, v9

    invoke-static {v14, v10}, Ljava/lang/Math;->max(II)I

    move-result v9

    int-to-float v9, v9

    invoke-direct {v8, v14, v6, v9}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    .line 112
    invoke-virtual {v3, v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 116
    :cond_136
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Pickers;->canPostNotifications(Landroid/content/Context;)Z

    move-result v3

    const/4 v4, 0x3

    if-nez v3, :cond_1af

    .line 117
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v3

    .line 118
    iget v6, v7, Lcom/etherealnymph/courseflow/Palette;->accentSoft:I

    const/high16 v8, 0x41500000    # 13.0f

    invoke-static {v1, v6, v8}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v6

    invoke-virtual {v3, v6}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v6, 0x41300000    # 11.0f

    .line 119
    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    const/high16 v9, 0x41000000    # 8.0f

    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v10

    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v14

    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-virtual {v3, v8, v10, v14, v9}, Landroid/view/View;->setPadding(IIII)V

    const v8, 0x7f030005

    const/16 v9, 0x10

    .line 120
    iget v10, v7, Lcom/etherealnymph/courseflow/Palette;->accent:I

    invoke-static {v1, v8, v9, v10}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v8

    invoke-virtual {v3, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const-string v8, "\u901a\u77e5\u672a\u5f00\u542f\uff0c\u5f85\u529e\u5230\u70b9\u4e0d\u4f1a\u5f39\u7a97"

    const/4 v9, 0x0

    .line 121
    invoke-static {v1, v8, v6, v12, v9}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v6

    const/high16 v8, 0x40e00000    # 7.0f

    .line 122
    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v6, v12, v9, v8, v9}, Landroid/widget/TextView;->setPadding(IIII)V

    const/high16 v8, 0x3f800000    # 1.0f

    const/4 v12, -0x2

    .line 0
    invoke-static {v9, v12, v8, v3, v6}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    const-string v6, "\u5f00\u542f"

    .line 125
    invoke-static {v1, v6, v10}, Lcom/etherealnymph/courseflow/Ui;->textButton(Landroid/content/Context;Ljava/lang/String;I)Landroid/widget/TextView;

    move-result-object v6

    .line 126
    new-instance v8, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda1;

    invoke-direct {v8, p0, v4}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;I)V

    invoke-virtual {v6, v8}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 127
    invoke-virtual {v3, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 128
    new-instance v6, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v8, -0x1

    invoke-direct {v6, v8, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v9, 0x41200000    # 10.0f

    .line 130
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    iput v9, v6, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 131
    invoke-virtual {v2, v3, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    move v6, v8

    goto :goto_1b0

    :cond_1af
    const/4 v12, -0x2

    .line 57
    :goto_1b0
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v3, v6, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v0, v2, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 59
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->root:Landroid/widget/LinearLayout;

    .line 137
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    const/high16 v3, 0x41500000    # 13.0f

    .line 138
    invoke-static {v1, v13, v3}, Lcom/etherealnymph/courseflow/Ui;->bg(Landroid/content/Context;IF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v3

    invoke-virtual {v2, v3}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v3, 0x40400000    # 3.0f

    .line 139
    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-virtual {v2, v6, v8, v9, v3}, Landroid/view/View;->setPadding(IIII)V

    const-string v3, "\u5f85\u5b8c\u6210"

    const-string v6, "\u5168\u90e8"

    const-string v8, "\u5df2\u5b8c\u6210"

    .line 140
    filled-new-array {v3, v6, v8}, [Ljava/lang/String;

    move-result-object v3

    const/4 v6, 0x0

    :goto_1e7
    if-ge v6, v4, :cond_275

    if-nez v6, :cond_1f2

    const/4 v8, 0x0

    .line 143
    invoke-direct {p0, v8}, Lcom/etherealnymph/courseflow/TodosScreen;->count(Z)I

    move-result v8

    const/4 v9, 0x1

    goto :goto_203

    :cond_1f2
    const/4 v8, 0x2

    const/4 v9, 0x1

    if-ne v6, v8, :cond_1fb

    invoke-direct {p0, v9}, Lcom/etherealnymph/courseflow/TodosScreen;->count(Z)I

    move-result v8

    goto :goto_203

    :cond_1fb
    iget-object v8, v5, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v8, v8, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v8}, Ljava/util/ArrayList;->size()I

    move-result v8

    .line 144
    :goto_203
    aget-object v10, v3, v6

    new-instance v12, Ljava/lang/StringBuilder;

    invoke-direct {v12}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v12, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v10, " "

    invoke-virtual {v12, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v12, v8}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v12}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v8

    .line 145
    iget v10, p0, Lcom/etherealnymph/courseflow/TodosScreen;->filter:I

    iget v12, v7, Lcom/etherealnymph/courseflow/Palette;->ink:I

    if-ne v10, v6, :cond_221

    move v13, v12

    goto :goto_222

    :cond_221
    move v13, v11

    :goto_222
    if-ne v10, v6, :cond_225

    goto :goto_226

    :cond_225
    const/4 v9, 0x0

    :goto_226
    const/high16 v10, 0x41400000    # 12.0f

    .line 144
    invoke-static {v1, v8, v10, v13, v9}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v8

    const/16 v9, 0x11

    .line 146
    invoke-virtual {v8, v9}, Landroid/widget/TextView;->setGravity(I)V

    .line 147
    iget v9, p0, Lcom/etherealnymph/courseflow/TodosScreen;->filter:I

    if-ne v9, v6, :cond_243

    iget v9, v7, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v10, v7, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v12, 0x41200000    # 10.0f

    const/high16 v13, 0x3f800000    # 1.0f

    invoke-static {v1, v9, v10, v13, v12}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v9

    const/4 v10, 0x0

    goto :goto_256

    :cond_243
    const/high16 v9, 0x41200000    # 10.0f

    .line 148
    invoke-static {v1, v9}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    int-to-float v9, v9

    const/16 v10, 0xe

    invoke-static {v12, v10}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v10

    const/4 v12, 0x0

    invoke-static {v1, v12, v9, v10}, Lcom/etherealnymph/courseflow/Ui;->pressable(Landroid/content/Context;IFI)Landroid/graphics/drawable/RippleDrawable;

    move-result-object v9

    move v10, v12

    .line 147
    :goto_256
    invoke-virtual {v8, v9}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    .line 149
    new-instance v9, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda0;

    invoke-direct {v9, p0, v6, v10}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda0;-><init>(Ljava/lang/Object;II)V

    invoke-virtual {v8, v9}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 153
    new-instance v9, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v12, 0x42080000    # 34.0f

    invoke-static {v1, v12}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v12

    const/high16 v13, 0x3f800000    # 1.0f

    invoke-direct {v9, v10, v12, v13}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v2, v8, v9}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    add-int/lit8 v6, v6, 0x1

    goto/16 :goto_1e7

    :cond_275
    const/4 v3, 0x0

    .line 155
    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v5, -0x2

    const/4 v6, -0x1

    invoke-direct {v4, v6, v5}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v5, 0x41a00000    # 20.0f

    .line 157
    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    const/high16 v8, 0x41600000    # 14.0f

    invoke-static {v1, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-virtual {v4, v6, v8, v5, v3}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 158
    invoke-virtual {v2, v4}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 59
    invoke-virtual {v0, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 60
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->root:Landroid/widget/LinearLayout;

    const-string v2, "\u641c\u7d22\u5f85\u529e\u6807\u9898\u6216\u5907\u6ce8"

    .line 169
    invoke-static {v1, v2, v7}, Lcom/etherealnymph/courseflow/Ui;->searchBar(Lcom/etherealnymph/courseflow/MainActivity;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/LinearLayout;

    move-result-object v2

    .line 348
    invoke-virtual {v2}, Landroid/view/View;->getTag()Ljava/lang/Object;

    move-result-object v3

    instance-of v3, v3, Landroid/widget/EditText;

    if-nez v3, :cond_2a8

    const/4 v3, 0x0

    goto :goto_2ae

    .line 349
    :cond_2a8
    invoke-virtual {v2}, Landroid/view/View;->getTag()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Landroid/widget/EditText;

    .line 170
    :goto_2ae
    iput-object v3, p0, Lcom/etherealnymph/courseflow/TodosScreen;->search:Landroid/widget/EditText;

    if-eqz v3, :cond_2cf

    .line 172
    iget-object v4, p0, Lcom/etherealnymph/courseflow/TodosScreen;->query:Ljava/lang/String;

    invoke-virtual {v3, v4}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 173
    iget-object v3, p0, Lcom/etherealnymph/courseflow/TodosScreen;->search:Landroid/widget/EditText;

    invoke-virtual {v3}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v4

    invoke-interface {v4}, Ljava/lang/CharSequence;->length()I

    move-result v4

    invoke-virtual {v3, v4}, Landroid/widget/EditText;->setSelection(I)V

    .line 174
    iget-object v3, p0, Lcom/etherealnymph/courseflow/TodosScreen;->search:Landroid/widget/EditText;

    new-instance v4, Lcom/etherealnymph/courseflow/NotesScreen$1;

    const/4 v5, 0x2

    invoke-direct {v4, v5, p0}, Lcom/etherealnymph/courseflow/NotesScreen$1;-><init>(ILjava/lang/Object;)V

    invoke-virtual {v3, v4}, Landroid/widget/TextView;->addTextChangedListener(Landroid/text/TextWatcher;)V

    .line 190
    :cond_2cf
    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v4, -0x2

    const/4 v5, -0x1

    invoke-direct {v3, v5, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v4, 0x41a00000    # 20.0f

    .line 192
    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    const/high16 v6, 0x41200000    # 10.0f

    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-static {v1, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/high16 v7, 0x40c00000    # 6.0f

    invoke-static {v1, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v3, v5, v6, v4, v7}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 193
    invoke-virtual {v2, v3}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 60
    invoke-virtual {v0, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 61
    new-instance v0, Landroid/widget/FrameLayout;

    invoke-direct {v0, v1}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->contentHost:Landroid/widget/FrameLayout;

    .line 62
    iget-object v2, p0, Lcom/etherealnymph/courseflow/TodosScreen;->root:Landroid/widget/LinearLayout;

    new-instance v3, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v4, 0x3f800000    # 1.0f

    const/4 v5, 0x0

    const/4 v6, -0x1

    invoke-direct {v3, v6, v5, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v2, v0, v3}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 64
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->screenScroll(Lcom/etherealnymph/courseflow/MainActivity;)Landroid/widget/ScrollView;

    move-result-object v0

    .line 65
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    const/high16 v3, 0x41a00000    # 20.0f

    .line 66
    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    const/high16 v5, 0x40800000    # 4.0f

    invoke-static {v1, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-static {v1, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    const/high16 v6, 0x41f00000    # 30.0f

    invoke-static {v1, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    invoke-virtual {v2, v4, v5, v3, v1}, Landroid/view/View;->setPadding(IIII)V

    .line 67
    iput-object v2, p0, Lcom/etherealnymph/courseflow/TodosScreen;->listHost:Landroid/widget/LinearLayout;

    .line 68
    invoke-virtual {v0, v2}, Landroid/widget/ScrollView;->addView(Landroid/view/View;)V

    .line 69
    iget-object v1, p0, Lcom/etherealnymph/courseflow/TodosScreen;->contentHost:Landroid/widget/FrameLayout;

    new-instance v2, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v3, -0x1

    invoke-direct {v2, v3, v3}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v1, v0, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 71
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->renderList()V

    return-void
.end method

.method private renderList()V
    .registers 23

    move-object/from16 v0, p0

    .line 198
    iget-object v1, v0, Lcom/etherealnymph/courseflow/TodosScreen;->listHost:Landroid/widget/LinearLayout;

    if-nez v1, :cond_7

    return-void

    .line 199
    :cond_7
    invoke-virtual {v1}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 200
    iget-object v1, v0, Lcom/etherealnymph/courseflow/TodosScreen;->query:Ljava/lang/String;

    invoke-virtual {v1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v1

    sget-object v2, Ljava/util/Locale;->ROOT:Ljava/util/Locale;

    invoke-virtual {v1, v2}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object v1

    .line 201
    new-instance v2, Ljava/util/ArrayList;

    invoke-direct {v2}, Ljava/util/ArrayList;-><init>()V

    .line 202
    iget-object v3, v0, Lcom/etherealnymph/courseflow/TodosScreen;->store:Lcom/etherealnymph/courseflow/Store;

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v3, v3, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v3}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v3

    :goto_25
    invoke-interface {v3}, Ljava/util/Iterator;->hasNext()Z

    move-result v4

    const/4 v5, 0x2

    const/4 v6, 0x1

    const/4 v7, 0x0

    if-eqz v4, :cond_78

    invoke-interface {v3}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 203
    iget v8, v0, Lcom/etherealnymph/courseflow/TodosScreen;->filter:I

    if-nez v8, :cond_3d

    iget-boolean v9, v4, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v9, :cond_3d

    goto :goto_25

    :cond_3d
    if-ne v8, v5, :cond_44

    .line 204
    iget-boolean v5, v4, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-nez v5, :cond_44

    goto :goto_25

    .line 205
    :cond_44
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-nez v5, :cond_74

    iget-object v5, v4, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    if-eqz v5, :cond_5c

    .line 656
    sget-object v8, Ljava/util/Locale;->ROOT:Ljava/util/Locale;

    invoke-virtual {v5, v8}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v5, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v5

    if-eqz v5, :cond_5c

    move v5, v6

    goto :goto_5d

    :cond_5c
    move v5, v7

    :goto_5d
    if-nez v5, :cond_74

    .line 205
    iget-object v5, v4, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    if-eqz v5, :cond_70

    .line 656
    sget-object v8, Ljava/util/Locale;->ROOT:Ljava/util/Locale;

    invoke-virtual {v5, v8}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v5, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v5

    if-eqz v5, :cond_70

    goto :goto_71

    :cond_70
    move v6, v7

    :goto_71
    if-nez v6, :cond_74

    goto :goto_25

    .line 206
    :cond_74
    invoke-virtual {v2, v4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_25

    .line 208
    :cond_78
    new-instance v3, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;

    const/4 v4, 0x6

    invoke-direct {v3, v4}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-static {v3}, Ljava/util/Comparator;->comparing(Ljava/util/function/Function;)Ljava/util/Comparator;

    move-result-object v3

    new-instance v4, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;

    const/4 v8, 0x7

    invoke-direct {v4, v8}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;-><init>(I)V

    .line 209
    invoke-interface {v3, v4}, Ljava/util/Comparator;->thenComparing(Ljava/util/function/Function;)Ljava/util/Comparator;

    move-result-object v3

    .line 208
    invoke-virtual {v2, v3}, Ljava/util/ArrayList;->sort(Ljava/util/Comparator;)V

    .line 211
    invoke-virtual {v2}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v3

    const/4 v4, -0x2

    const/high16 v8, 0x40800000    # 4.0f

    iget-object v9, v0, Lcom/etherealnymph/courseflow/TodosScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    iget-object v10, v0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    if-eqz v3, :cond_f6

    .line 212
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-eqz v2, :cond_ac

    .line 213
    iget v2, v0, Lcom/etherealnymph/courseflow/TodosScreen;->filter:I

    if-ne v2, v5, :cond_a9

    const-string v2, "\u8fd8\u6ca1\u6709\u5b8c\u6210\u7684\u5f85\u529e"

    goto :goto_ae

    :cond_a9
    const-string v2, "\u8fd9\u91cc\u5f88\u6e05\u9759"

    goto :goto_ae

    :cond_ac
    const-string v2, "\u6ca1\u6709\u627e\u5230\u76f8\u5173\u5f85\u529e"

    .line 215
    :goto_ae
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v3

    if-eqz v3, :cond_b7

    const-string v3, "\u6dfb\u52a0\u4e00\u9879\u5f85\u529e\uff0c\u5230\u65f6\u95f4\u4f1a\u63d0\u9192\u4f60\u3002"

    goto :goto_b9

    :cond_b7
    const-string v3, "\u6362\u4e00\u4e2a\u5173\u952e\u8bcd\u8bd5\u8bd5\u3002"

    .line 216
    :goto_b9
    iget-object v11, v0, Lcom/etherealnymph/courseflow/TodosScreen;->listHost:Landroid/widget/LinearLayout;

    const v12, 0x7f030021

    invoke-static {v10, v12, v2, v3, v9}, Lcom/etherealnymph/courseflow/Ui;->emptyState(Lcom/etherealnymph/courseflow/MainActivity;ILjava/lang/String;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/LinearLayout;

    move-result-object v2

    invoke-virtual {v11, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 217
    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_f5

    iget v1, v0, Lcom/etherealnymph/courseflow/TodosScreen;->filter:I

    if-eq v1, v5, :cond_f5

    const-string v1, "\u65b0\u5efa\u5f85\u529e"

    .line 218
    invoke-static {v10, v1, v9}, Lcom/etherealnymph/courseflow/Ui;->primaryButton(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v1

    .line 219
    new-instance v2, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda1;

    invoke-direct {v2, v0, v7}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;I)V

    invoke-virtual {v1, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 220
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v3, 0x432a0000    # 170.0f

    .line 221
    invoke-static {v10, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    invoke-direct {v2, v3, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 222
    iput v6, v2, Landroid/widget/LinearLayout$LayoutParams;->gravity:I

    .line 223
    invoke-static {v10, v8}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    iput v3, v2, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 224
    iget-object v0, v0, Lcom/etherealnymph/courseflow/TodosScreen;->listHost:Landroid/widget/LinearLayout;

    invoke-virtual {v0, v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    :cond_f5
    return-void

    .line 232
    :cond_f6
    invoke-virtual {v2}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    move v2, v7

    move v3, v2

    move v11, v3

    :goto_fd
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v12

    if-eqz v12, :cond_39b

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v12

    check-cast v12, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 233
    iget-boolean v13, v12, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v13, :cond_120

    if-nez v2, :cond_14b

    .line 235
    iget-object v2, v0, Lcom/etherealnymph/courseflow/TodosScreen;->listHost:Landroid/widget/LinearLayout;

    const-string v13, "\u5df2\u5b8c\u6210"

    invoke-direct {v0, v13}, Lcom/etherealnymph/courseflow/TodosScreen;->sectionLabel(Ljava/lang/String;)Landroid/widget/LinearLayout;

    move-result-object v13

    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/TodosScreen;->sectionLp()Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v14

    invoke-virtual {v2, v13, v14}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    move v2, v6

    goto :goto_14b

    .line 238
    :cond_120
    invoke-static {v12}, Lcom/etherealnymph/courseflow/TodosScreen;->isOverdue(Lcom/etherealnymph/courseflow/Store$Todo;)Z

    move-result v13

    if-eqz v13, :cond_139

    if-nez v11, :cond_14b

    .line 240
    iget-object v11, v0, Lcom/etherealnymph/courseflow/TodosScreen;->listHost:Landroid/widget/LinearLayout;

    const-string v13, "\u5df2\u903e\u671f"

    invoke-direct {v0, v13}, Lcom/etherealnymph/courseflow/TodosScreen;->sectionLabel(Ljava/lang/String;)Landroid/widget/LinearLayout;

    move-result-object v13

    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/TodosScreen;->sectionLp()Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v14

    invoke-virtual {v11, v13, v14}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    move v11, v6

    goto :goto_14b

    :cond_139
    if-nez v3, :cond_14b

    .line 245
    iget-object v3, v0, Lcom/etherealnymph/courseflow/TodosScreen;->listHost:Landroid/widget/LinearLayout;

    const-string v13, "\u5f85\u5b8c\u6210"

    invoke-direct {v0, v13}, Lcom/etherealnymph/courseflow/TodosScreen;->sectionLabel(Ljava/lang/String;)Landroid/widget/LinearLayout;

    move-result-object v13

    invoke-direct/range {p0 .. p0}, Lcom/etherealnymph/courseflow/TodosScreen;->sectionLp()Landroid/widget/LinearLayout$LayoutParams;

    move-result-object v14

    invoke-virtual {v3, v13, v14}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    move v3, v6

    .line 249
    :cond_14b
    :goto_14b
    iget-object v13, v0, Lcom/etherealnymph/courseflow/TodosScreen;->listHost:Landroid/widget/LinearLayout;

    .line 275
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v14

    .line 276
    iget v15, v9, Lcom/etherealnymph/courseflow/Palette;->surface:I

    iget v4, v9, Lcom/etherealnymph/courseflow/Palette;->line:I

    const/high16 v8, 0x41900000    # 18.0f

    const/high16 v5, 0x3f800000    # 1.0f

    invoke-static {v10, v15, v4, v5, v8}, Lcom/etherealnymph/courseflow/Ui;->stroke(Landroid/content/Context;IIFF)Landroid/graphics/drawable/GradientDrawable;

    move-result-object v4

    invoke-virtual {v14, v4}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v4, 0x41000000    # 8.0f

    .line 277
    invoke-static {v10, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    const/high16 v15, 0x41400000    # 12.0f

    invoke-static {v10, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    const/high16 v4, 0x41500000    # 13.0f

    invoke-static {v10, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    invoke-static {v10, v15}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v15

    invoke-virtual {v14, v8, v5, v4, v15}, Landroid/view/View;->setPadding(IIII)V

    .line 278
    iget-boolean v4, v12, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v4, :cond_183

    const v4, 0x3f2e147b    # 0.68f

    invoke-virtual {v14, v4}, Landroid/view/View;->setAlpha(F)V

    .line 280
    :cond_183
    iget-boolean v4, v12, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v4, :cond_18b

    const v5, 0x7f030007

    goto :goto_18e

    :cond_18b
    const v5, 0x7f03000a

    :goto_18e
    iget v8, v9, Lcom/etherealnymph/courseflow/Palette;->danger:I

    iget v15, v9, Lcom/etherealnymph/courseflow/Palette;->primary:I

    iget v7, v9, Lcom/etherealnymph/courseflow/Palette;->faint:I

    if-eqz v4, :cond_198

    move v4, v15

    goto :goto_1a1

    .line 281
    :cond_198
    invoke-static {v12}, Lcom/etherealnymph/courseflow/TodosScreen;->isOverdue(Lcom/etherealnymph/courseflow/Store$Todo;)Z

    move-result v4

    if-eqz v4, :cond_1a0

    move v4, v8

    goto :goto_1a1

    :cond_1a0
    move v4, v7

    :goto_1a1
    const/16 v6, 0x17

    .line 280
    invoke-static {v10, v5, v6, v4}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v4

    .line 282
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v5

    const/high16 v6, 0x40a00000    # 5.0f

    move-object/from16 v16, v1

    .line 283
    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    move/from16 v17, v2

    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    move/from16 v18, v3

    const/high16 v3, 0x41100000    # 9.0f

    invoke-static {v10, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    move/from16 v19, v8

    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-virtual {v5, v1, v2, v3, v8}, Landroid/view/View;->setPadding(IIII)V

    .line 284
    invoke-virtual {v5, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/4 v1, 0x1

    .line 285
    invoke-virtual {v5, v1}, Landroid/view/View;->setClickable(Z)V

    .line 286
    iget-boolean v1, v12, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v1, :cond_1d8

    const-string v1, "\u6807\u8bb0\u4e3a\u672a\u5b8c\u6210"

    goto :goto_1da

    :cond_1d8
    const-string v1, "\u6807\u8bb0\u4e3a\u5df2\u5b8c\u6210"

    :goto_1da
    invoke-virtual {v5, v1}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 287
    new-instance v1, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda7;

    const/4 v2, 0x0

    invoke-direct {v1, v0, v12, v2}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda7;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;I)V

    invoke-virtual {v5, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 288
    invoke-virtual {v14, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 290
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    .line 291
    iget v2, v12, Lcom/etherealnymph/courseflow/Store$Todo;->priority:I

    if-lez v2, :cond_20b

    iget-boolean v3, v12, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-nez v3, :cond_20b

    const/4 v3, 0x2

    if-lt v2, v3, :cond_1fb

    const-string v4, "\u91cd\u8981"

    goto :goto_1fd

    :cond_1fb
    const-string v4, "\u4f18\u5148"

    :goto_1fd
    if-lt v2, v3, :cond_202

    .line 293
    iget v2, v9, Lcom/etherealnymph/courseflow/Palette;->accent:I

    goto :goto_204

    :cond_202
    iget v2, v9, Lcom/etherealnymph/courseflow/Palette;->gold:I

    .line 292
    :goto_204
    invoke-static {v10, v4, v2, v9}, Lcom/etherealnymph/courseflow/Ui;->pill(Landroid/content/Context;Ljava/lang/String;ILcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object v2

    .line 294
    invoke-virtual {v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 296
    :cond_20b
    iget-object v2, v12, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    iget-boolean v3, v12, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v3, :cond_213

    move v3, v7

    goto :goto_215

    :cond_213
    iget v3, v9, Lcom/etherealnymph/courseflow/Palette;->ink:I

    :goto_215
    const/high16 v4, 0x41680000    # 14.5f

    const/4 v5, 0x1

    invoke-static {v10, v2, v4, v3, v5}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    .line 297
    iget-boolean v3, v12, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v3, :cond_229

    invoke-virtual {v2}, Landroid/widget/TextView;->getPaintFlags()I

    move-result v3

    or-int/lit8 v3, v3, 0x10

    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setPaintFlags(I)V

    .line 298
    :cond_229
    iget v3, v12, Lcom/etherealnymph/courseflow/Store$Todo;->priority:I

    if-lez v3, :cond_236

    iget-boolean v3, v12, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-nez v3, :cond_236

    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v3

    goto :goto_237

    :cond_236
    const/4 v3, 0x0

    :goto_237
    const/4 v4, 0x0

    invoke-virtual {v2, v4, v3, v4, v4}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 299
    invoke-virtual {v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 300
    iget-object v2, v12, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    invoke-static {v2}, Lcom/etherealnymph/courseflow/WeekSpec;->stripForPreview(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const/16 v3, 0xa

    const/16 v4, 0x20

    invoke-virtual {v2, v3, v4}, Ljava/lang/String;->replace(CC)Ljava/lang/String;

    move-result-object v2

    .line 301
    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z

    move-result v3

    const-string v4, "  \u00b7  "

    if-eqz v3, :cond_262

    iget-object v3, v12, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    if-eqz v3, :cond_25f

    invoke-virtual {v3}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v3

    if-nez v3, :cond_25f

    goto :goto_262

    :cond_25f
    const/4 v3, 0x2

    const/4 v8, 0x0

    goto :goto_2ac

    .line 302
    :cond_262
    :goto_262
    iget-object v3, v12, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    if-eqz v3, :cond_290

    invoke-virtual {v3}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v3

    if-nez v3, :cond_290

    .line 303
    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z

    move-result v3

    if-nez v3, :cond_276

    invoke-virtual {v2, v4}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    .line 304
    :cond_276
    iget-object v3, v12, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    invoke-virtual {v3}, Ljava/util/ArrayList;->size()I

    move-result v3

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v5, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v2, " \u4e2a\u9644\u4ef6"

    invoke-virtual {v5, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    :cond_290
    const/high16 v3, 0x41380000    # 11.5f

    .line 306
    iget v5, v9, Lcom/etherealnymph/courseflow/Palette;->sub:I

    const/4 v8, 0x0

    invoke-static {v10, v2, v3, v5, v8}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v2

    const/4 v3, 0x2

    .line 307
    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setMaxLines(I)V

    .line 308
    sget-object v5, Landroid/text/TextUtils$TruncateAt;->END:Landroid/text/TextUtils$TruncateAt;

    invoke-virtual {v2, v5}, Landroid/widget/TextView;->setEllipsize(Landroid/text/TextUtils$TruncateAt;)V

    .line 309
    invoke-static {v10, v6}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-virtual {v2, v8, v5, v8, v8}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 310
    invoke-virtual {v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 312
    :goto_2ac
    invoke-static {v10}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v2

    const/high16 v5, 0x41000000    # 8.0f

    .line 313
    invoke-static {v10, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    invoke-virtual {v2, v8, v6, v8, v8}, Landroid/view/View;->setPadding(IIII)V

    .line 314
    iget-wide v5, v12, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    const-wide/16 v20, 0x0

    cmp-long v5, v5, v20

    if-gtz v5, :cond_2d8

    iget-wide v5, v12, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    cmp-long v5, v5, v20

    if-lez v5, :cond_2c8

    goto :goto_2d8

    :cond_2c8
    const/high16 v4, 0x41280000    # 10.5f

    const-string v5, "\u65e0\u63d0\u9192\u65f6\u95f4"

    .line 330
    invoke-static {v10, v5, v4, v7, v8}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    invoke-virtual {v2, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    const/high16 v5, 0x40800000    # 4.0f

    const/4 v6, 0x0

    goto/16 :goto_363

    .line 315
    :cond_2d8
    :goto_2d8
    iget-boolean v5, v12, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v5, :cond_2dd

    goto :goto_2ff

    :cond_2dd
    invoke-static {v12}, Lcom/etherealnymph/courseflow/TodosScreen;->isOverdue(Lcom/etherealnymph/courseflow/Store$Todo;)Z

    move-result v5

    if-eqz v5, :cond_2e6

    move/from16 v8, v19

    goto :goto_300

    .line 316
    :cond_2e6
    iget-wide v5, v12, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    cmp-long v8, v5, v20

    if-lez v8, :cond_2ed

    goto :goto_2ef

    :cond_2ed
    iget-wide v5, v12, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    :goto_2ef
    invoke-static {v5, v6}, Lcom/etherealnymph/courseflow/Dates;->dateOf(J)Ljava/time/LocalDate;

    move-result-object v5

    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v6

    invoke-virtual {v5, v6}, Ljava/time/LocalDate;->equals(Ljava/lang/Object;)Z

    move-result v5

    if-eqz v5, :cond_2ff

    move v8, v15

    goto :goto_300

    :cond_2ff
    :goto_2ff
    move v8, v7

    :goto_300
    const v5, 0x7f03000b

    const/16 v6, 0xd

    .line 318
    invoke-static {v10, v5, v6, v8}, Lcom/etherealnymph/courseflow/Ui;->icon(Landroid/content/Context;III)Landroid/widget/ImageView;

    move-result-object v5

    invoke-virtual {v2, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 319
    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    .line 320
    iget-boolean v6, v12, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    if-eqz v6, :cond_31a

    const-string v6, "\u5df2\u5b8c\u6210 \u00b7 "

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 321
    :cond_31a
    iget-wide v6, v12, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    cmp-long v6, v6, v20

    if-lez v6, :cond_337

    const-string v6, "\u5f00\u59cb "

    .line 322
    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    iget-wide v6, v12, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    invoke-static {v6, v7}, Lcom/etherealnymph/courseflow/Dates;->dueLabel(J)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 323
    iget-wide v6, v12, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    cmp-long v6, v6, v20

    if-lez v6, :cond_337

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 325
    :cond_337
    iget-wide v6, v12, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    cmp-long v4, v6, v20

    if-lez v4, :cond_34b

    const-string v4, "\u622a\u6b62 "

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    iget-wide v6, v12, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    invoke-static {v6, v7}, Lcom/etherealnymph/courseflow/Dates;->dueLabel(J)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    .line 326
    :cond_34b
    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    const v5, 0x41233333    # 10.2f

    const/4 v6, 0x0

    invoke-static {v10, v4, v5, v8, v6}, Lcom/etherealnymph/courseflow/Ui;->text(Landroid/content/Context;Ljava/lang/String;FIZ)Landroid/widget/TextView;

    move-result-object v4

    const/high16 v5, 0x40800000    # 4.0f

    .line 327
    invoke-static {v10, v5}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    invoke-virtual {v4, v7, v6, v6, v6}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 328
    invoke-virtual {v2, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 332
    :goto_363
    invoke-virtual {v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 333
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v4, 0x3f800000    # 1.0f

    const/4 v7, -0x2

    invoke-direct {v2, v6, v7, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    invoke-virtual {v14, v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    const/4 v1, 0x1

    .line 335
    invoke-virtual {v14, v1}, Landroid/view/View;->setClickable(Z)V

    .line 336
    new-instance v2, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda7;

    invoke-direct {v2, v0, v12, v1}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda7;-><init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;I)V

    invoke-virtual {v14, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 268
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v4, -0x1

    invoke-direct {v2, v4, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v4, 0x41000000    # 8.0f

    .line 270
    invoke-static {v10, v4}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v4

    iput v4, v2, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    .line 249
    invoke-virtual {v13, v14, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    move v8, v5

    move v4, v7

    move/from16 v2, v17

    move v5, v3

    move v7, v6

    move/from16 v3, v18

    move v6, v1

    move-object/from16 v1, v16

    goto/16 :goto_fd

    :cond_39b
    return-void
.end method

.method private sectionLabel(Ljava/lang/String;)Landroid/widget/LinearLayout;
    .registers 5

    .line 254
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->row(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v1

    .line 255
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->p:Lcom/etherealnymph/courseflow/Palette;

    invoke-static {v0, p1, p0}, Lcom/etherealnymph/courseflow/Ui;->section(Landroid/content/Context;Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)Landroid/widget/TextView;

    move-result-object p0

    const/high16 p1, 0x3f800000    # 1.0f

    const/4 v0, 0x0

    const/4 v2, -0x2

    .line 0
    invoke-static {v0, v2, p1, v1, p0}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(IIFLandroid/widget/LinearLayout;Landroid/widget/TextView;)V

    return-object v1
.end method

.method private sectionLp()Landroid/widget/LinearLayout$LayoutParams;
    .registers 4

    .line 261
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v1, -0x1

    const/4 v2, -0x2

    invoke-direct {v0, v1, v2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 263
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    const/high16 v1, 0x41600000    # 14.0f

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p0

    iput p0, v0, Landroid/widget/LinearLayout$LayoutParams;->topMargin:I

    return-object v0
.end method


# virtual methods
.method public final build()Landroid/view/View;
    .registers 4

    .line 48
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->a:Lcom/etherealnymph/courseflow/MainActivity;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Ui;->column(Landroid/content/Context;)Landroid/widget/LinearLayout;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->root:Landroid/widget/LinearLayout;

    .line 49
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->rebuildAll()V

    .line 50
    iget-boolean v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->openNew:Z

    if-eqz v0, :cond_1a

    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->root:Landroid/widget/LinearLayout;

    new-instance v1, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda2;

    const/4 v2, 0x3

    invoke-direct {v1, v2, p0}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda2;-><init>(ILjava/lang/Object;)V

    invoke-virtual {v0, v1}, Landroid/view/View;->post(Ljava/lang/Runnable;)Z

    .line 51
    :cond_1a
    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->root:Landroid/widget/LinearLayout;

    return-object p0
.end method

.method public final onBack()Z
    .registers 4

    .line 661
    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->query:Ljava/lang/String;

    const/4 v1, 0x1

    if-eqz v0, :cond_1a

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_1a

    const-string v0, ""

    .line 662
    iput-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->query:Ljava/lang/String;

    .line 663
    iget-object v2, p0, Lcom/etherealnymph/courseflow/TodosScreen;->search:Landroid/widget/EditText;

    if-eqz v2, :cond_16

    invoke-virtual {v2, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 664
    :cond_16
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->renderList()V

    return v1

    .line 667
    :cond_1a
    iget v0, p0, Lcom/etherealnymph/courseflow/TodosScreen;->filter:I

    const/4 v2, 0x0

    if-eqz v0, :cond_25

    .line 668
    iput v2, p0, Lcom/etherealnymph/courseflow/TodosScreen;->filter:I

    .line 669
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->rebuildAll()V

    return v1

    :cond_25
    return v2
.end method
